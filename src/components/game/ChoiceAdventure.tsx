"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";
import { ChachaMascot } from "@/components/character/ChachaMascot";
import {
  SubjectMascot,
  SUBJECT_MASCOT_META,
  teacherListenLabel,
  mascotMoodFromCharacterMood,
  type SubjectMascotKind,
} from "@/components/character/SubjectMascot";
import { SpeechBubble } from "@/components/character/SpeechBubble";
import { AdventureHud } from "@/components/game/AdventureHud";
import { CompletionScreen } from "@/components/game/CompletionScreen";
import { JourneyMap } from "@/components/game/JourneyMap";
import { MicControl } from "@/components/game/MicControl";
import { SPEECH_LANG } from "@/config";
import { ActivityVisuals } from "@/features/math/ActivityVisuals";
import { LEARNING_PHASE_LABELS } from "@/features/math/topics";
import { useAdventureProgress } from "@/lib/game/useAdventureProgress";
import { playGentlePop, playSuccessChime } from "@/lib/sound";
import { useSpeechRecognition } from "@/lib/speech/useSpeechRecognition";
import { findRecordedClip } from "@/lib/speech/recordedLessonSpeech";
import { addressLearner, useLessonNarration } from "@/lib/speech/useLessonNarration";
import type { LearningActivity } from "@/types/game";
import { cn } from "@/lib/utils";

const GENTLE_TRY_AGAIN = "Almost there! Let's try together.";
const LISTENING_LINE = "I'm listening… tell me your answer!";

export interface ChoiceTopic {
  readonly id: string;
  readonly title: string;
  readonly concept: string;
}

export interface ChoiceAdventureStrings {
  readonly welcomeTitle: string;
  readonly welcomeSubtitle: string;
  readonly welcomeLine: string;
  readonly welcomeBody: string;
  readonly topicsHeading: string;
  readonly startButton: string;
  readonly howToTap: string;
  readonly howToListen: string;
  readonly howToSafe: string;
  readonly completionTitle: string;
  readonly completionBody: string;
  readonly tapPicturePrompt: string;
  readonly tapLetterPrompt: string;
  readonly listenLabel?: string;
  readonly speakingLabel?: string;
  readonly continueButton?: string;
  readonly finishButton?: string;
  readonly finishActivityHint?: string;
  readonly retryLine?: string;
  readonly listeningLine?: string;
}

/**
 * Visuals whose completion signal must happen before a teach/explore
 * stop can be finished — the child does the activity, not just steps
 * through narration. Signals: matched / sorted / completed / found /
 * correct experiment pick / exact ten-frame count / any letter-form tap.
 */
const COMPLETION_VISUAL_TYPES: ReadonlySet<string> = new Set([
  "letter-match",
  "picture-match",
  "sorting-bins",
  "sequence-steps",
  "collect-set",
  "word-build",
  "sentence-build",
  "memory-match",
  "find-scene",
  "experiment",
  "ten-frame",
  "letter-forms",
  "story-scene",
  "picture-choice",
  "letter-choice",
]);

export interface ChoiceAdventureProps {
  readonly activities: readonly LearningActivity[];
  readonly topics: readonly ChoiceTopic[];
  readonly strings: ChoiceAdventureStrings;
  /** Speech-recognition locale (default en-IN; Hindi passes hi-IN). */
  readonly speechLang?: string;
  /** Text-to-speech locale (default en-IN; Hindi passes hi-IN). */
  readonly ttsLang?: string;
  /** Subject teacher, with Chacha as the guide. */
  readonly subject?: SubjectMascotKind;
  readonly onFinish?: (result: { xp: number; totalXp: number; starsEarned: readonly boolean[]; completedIds: readonly string[] }) => void;
  readonly onExit?: () => void;
  readonly heading?: string;
  readonly autoStart?: boolean;
  readonly studentName?: string;
  readonly completionTitle?: string;
  readonly completionBody?: string;
}

/**
 * Shared choice-based adventure shell (English, EVS). Mirrors the
 * Mathematics teach-first shell: teach/explore stops step through
 * teachSteps with the visual as demonstration/manipulation and no
 * multiple-choice UI; practice/assess stops answer by tapping the
 * visual itself (pictures/letters/builds/matches/sorts) or, for
 * picture-choice word answers, by speaking.
 */
export function ChoiceAdventure({
  activities,
  topics,
  strings,
  speechLang = SPEECH_LANG,
  ttsLang = SPEECH_LANG,
  subject,
  onFinish,
  onExit,
  heading,
  autoStart,
  studentName,
  completionTitle,
  completionBody,
}: ChoiceAdventureProps) {
  const teacherName = subject ? SUBJECT_MASCOT_META[subject].name : "the guide";
  const listenLabel = strings.listenLabel ?? teacherListenLabel(subject);
  const progress = useAdventureProgress(activities);
  const speech = useSpeechRecognition(speechLang);
  const {
    stage,
    currentIndex,
    currentActivity: activity,
    xp,
    totalXp,
    starsEarned,
    feedback,
    isCelebrating,
  } = progress;

  const [muted, setMuted] = useState(false);
  const [run, setRun] = useState(0);
  const [teachStep, setTeachStep] = useState<{
    readonly activityId: string;
    readonly step: number;
  }>({ activityId: "", step: 0 });
  const [exploreDoneId, setExploreDoneId] = useState<string>("");
  const continueRef = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    if (autoStart) {
      progress.startAdventure();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart]);

  const isListening = speech.status === "listening";

  useEffect(() => {
    if (isCelebrating) continueRef.current?.focus();
  }, [isCelebrating]);

  const phase = activity?.phase ?? "practice";
  const isTeachingStop = !!activity && (phase === "teach" || phase === "explore");
  const teachLines =
    activity?.teachSteps && activity.teachSteps.length > 0
      ? activity.teachSteps
      : activity
        ? [activity.introLine]
        : [];
  const teachStepIndex =
    activity && teachStep.activityId === activity.id
      ? Math.min(teachStep.step, Math.max(0, teachLines.length - 1))
      : 0;
  const isLastTeachStep = teachStepIndex >= teachLines.length - 1;
  const interactionLocked = isTeachingStop && teachStepIndex < (activity?.interactionStartsAtStep ?? 0);
  const topic = topics.find((entry) => entry.id === activity?.topicId);
  const needsExploreCompletion =
    !!activity &&
    isTeachingStop &&
    COMPLETION_VISUAL_TYPES.has(activity.visual.type);
  const exploreComplete =
    !needsExploreCompletion || exploreDoneId === activity?.id;
  const showMic =
    !!activity && !isTeachingStop && !isCelebrating && activity.visual.type === "picture-choice";
  const isLastActivity = currentIndex >= activities.length - 1;

  const mood = isCelebrating
    ? "celebrating"
    : isListening
      ? "thinking"
      : feedback?.kind === "incorrect"
        ? "encouraging"
        : "idle";

  const retryLine = strings.retryLine ?? GENTLE_TRY_AGAIN;
  const rawBubbleLine = !activity
    ? ""
    : isCelebrating
      ? activity.successLine
      : isTeachingStop
        ? (teachLines[teachStepIndex] ?? activity.introLine)
        : isListening
          ? (strings.listeningLine ?? LISTENING_LINE)
          : feedback?.kind === "incorrect"
            ? `${retryLine} ${feedback.hint ?? activity.hintLine}`
            : activity.introLine;

  const bubbleLine = addressLearner(rawBubbleLine, studentName);
  // The text still greets the learner by name. Prerecorded narration uses the fixed classroom script.
  const lineForPlayback = (line: string) => findRecordedClip(subject, line)
    ? line
    : addressLearner(line, studentName);
  const speechLine = !activity ? "" : lineForPlayback(isTeachingStop || isCelebrating || feedback?.kind === "incorrect"
    ? rawBubbleLine
    : activity.questionSpoken);
  const narrationKey = stage === "playing" && activity && !isListening
    ? activity.id + (isCelebrating ? ":success" : isTeachingStop ? ":step:" + teachStepIndex
      : feedback?.kind === "incorrect" ? ":retry:" + progress.attemptsOnCurrent
      : ":question")
    : undefined;
  const narration = useLessonNarration(narrationKey && run + ":" + narrationKey, speechLine, muted || isListening, ttsLang, subject);

  const submitChoice = (value: string, source: "tap" | "voice") => {
    if (!activity || isCelebrating || (source === "tap" && isListening)) return;
    if (source === "tap") speech.clearFeedback();
    const correct = progress.submitAnswer(value, source, {
      correctMessage: activity.successLine,
      incorrectMessage: retryLine,
    });
    if (correct) playSuccessChime(muted);
    else playGentlePop(muted);
  };

  const handleChoice = (value: string) => {
    if (!activity || isCelebrating || interactionLocked || isListening) return;
    const visualType = activity.visual.type;
    if (
      (visualType === "letter-match" || visualType === "picture-match") &&
      value === "matched"
    ) {
      if (isTeachingStop) {
        setExploreDoneId(activity.id);
        return;
      }
      submitChoice(value, "tap");
      return;
    }
    if (isTeachingStop) {
      // Interactive demonstration: a completion signal (or any tap on
      // letter-forms) unlocks finishing this teaching stop.
      if (COMPLETION_VISUAL_TYPES.has(visualType)) {
        setExploreDoneId(activity.id);
      }
      return;
    }
    submitChoice(value, "tap");
  };

  const handleTeachComplete = () => {
    if (activity && !interactionLocked) setExploreDoneId(activity.id);
  };

  const handleTeachNext = () => {
    if (!activity || isCelebrating || (isLastTeachStep && !exploreComplete)) return;
    if (!isLastTeachStep) {
      const nextStep = teachStepIndex + 1;
      setTeachStep({ activityId: activity.id, step: nextStep });
      narration.play(lineForPlayback(teachLines[nextStep] ?? activity.introLine), run + ":" + activity.id + ":step:" + nextStep);
      return;
    }
    narration.stop();
    const correct = progress.submitAnswer(activity.correctAnswer, "tap", {
      correctMessage: activity.successLine,
      incorrectMessage: retryLine,
    });
    if (correct) playSuccessChime(muted);
  };

  const handleStartListening = () => {
    if (!activity || isCelebrating) return;
    narration.stop();
    speech.clearFeedback();
    speech.startListening((rawTranscript) => {
      submitChoice(rawTranscript, "voice");
    });
  };

  const resetLocalState = () => {
    narration.reset();
    setTeachStep({ activityId: "", step: 0 });
    setExploreDoneId("");
  };

  const handleStartAdventure = () => {
    resetLocalState();
    progress.startAdventure();
  };

  const handleRestart = () => {
    setRun((prev) => prev + 1);
    resetLocalState();
    speech.stopListening();
    progress.restart();
  };

  const handleContinue = () => {
    narration.stop();
    speech.stopListening();
    progress.advance();
  };

  const starsEarnedCount = starsEarned.filter(Boolean).length;

  const finishReportedRef = useRef(false);
  useEffect(() => {
    if (stage === "complete" && !finishReportedRef.current) {
      finishReportedRef.current = true;
      onFinish?.({ xp, totalXp, starsEarned, completedIds: activities.filter((_, i) => starsEarned[i]).map((a) => a.id) });
    }
    if (stage !== "complete") finishReportedRef.current = false;
  }, [stage, onFinish, xp, totalXp, starsEarned, activities]);

  const visualHint = !activity
    ? ""
    : interactionLocked ? "Look and listen first."
    : isTeachingStop && phase === "teach"
      ? "Look, listen and tap along with " + teacherName
      : isTeachingStop
        ? "Explore — tap and discover with Chacha"
        : activity.visual.type === "letter-choice"
          ? strings.tapLetterPrompt
          : activity.visual.type === "word-build" ||
              activity.visual.type === "sentence-build"
            ? "Tap the blocks in order"
            : activity.visual.type === "picture-match"
              ? "Tap a picture, then its partner"
              : activity.visual.type === "sorting-bins"
                ? "Tap an object, then tap its basket"
                : activity.visual.type === "sequence-steps"
                  ? "Tap the pictures in the right order"
                  : activity.visual.type === "collect-set"
                    ? "Tap the pictures you need, then Finished"
                    : strings.tapPicturePrompt;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-5 sm:px-6">
      {heading ? <p className="font-display text-lg font-extrabold text-ink">{heading}</p> : null}
      <AdventureHud
        xp={xp}
        starsEarnedCount={starsEarnedCount}
        starsTotal={activities.length}
        muted={muted}
        showRestart={stage === "playing"}
        onToggleMute={() => { if (!muted) narration.stop(); setMuted((prev) => !prev); }}
        onRestart={handleRestart}
        onExit={onExit}
        exitLabel="Back"
      />

      {stage === "welcome" ? (
        <section
          aria-labelledby="choice-welcome-title"
          className="animate-rise rounded-[2rem] border border-border bg-surface px-6 py-8 shadow-raised sm:px-10"
        >
          <div className="flex flex-col items-center gap-5 text-center">
            <div className="flex items-end justify-center gap-3">
              <ChachaMascot mood="happy" className="h-44 w-44 sm:h-56 sm:w-56" />
              {subject ? (
                <SubjectMascot subject={subject} mood="curious" className="h-28 w-28 shrink-0" />
              ) : null}
            </div>
            <SpeechBubble className="max-w-md text-left">
              {addressLearner(strings.welcomeLine, studentName)}
            </SpeechBubble>
            <div>
              <p className="font-display text-sm font-extrabold tracking-[0.16em] text-brand uppercase">
                {strings.welcomeSubtitle}
              </p>
              <h1 id="choice-welcome-title" className="mt-1 font-display text-4xl font-extrabold text-ink sm:text-5xl">
                {strings.welcomeTitle}
              </h1>
              <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed font-semibold text-ink-soft">
                {strings.welcomeBody}
              </p>
            </div>
            <div className="max-w-xl">
              <p className="font-display text-sm font-extrabold tracking-[0.16em] text-brand-strong uppercase">
                {strings.topicsHeading}
              </p>
              <ul className="mt-2 flex flex-wrap justify-center gap-2">
                {topics.map((topicItem) => (
                  <li
                    key={topicItem.id}
                    className="rounded-full bg-brand-soft px-3 py-1 text-sm font-bold text-brand-strong"
                  >
                    {topicItem.title}
                  </li>
                ))}
              </ul>
            </div>
            <ul className="max-w-md space-y-1 text-sm font-semibold text-muted">
              <li>{strings.howToTap}</li>
              <li>{strings.howToListen}</li>
              <li>{strings.howToSafe}</li>
            </ul>
            <button
              type="button"
              onClick={handleStartAdventure}
              className="inline-flex min-h-16 items-center justify-center gap-2 rounded-full bg-accent px-10 font-display text-xl font-extrabold text-on-accent shadow-raised transition hover:-translate-y-0.5 hover:bg-accent focus-visible:shadow-focus focus-visible:outline-none"
            >
              {strings.startButton}
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </section>
      ) : null}

      {stage === "playing" && activity ? (
        <section
          aria-labelledby="activity-question"
          className="rounded-[2rem] border border-border bg-surface px-4 py-6 shadow-raised sm:px-8"
        >
          <JourneyMap
            activities={activities}
            currentIndex={currentIndex}
            completed={starsEarned}
            isComplete={false}
          />

          <div className="mt-6 grid items-start gap-6 lg:grid-cols-[auto_1fr] lg:gap-10">
            <div className="flex flex-col items-center gap-4">
              {subject ? (
                <div className="flex items-end justify-center gap-1">
                  <SubjectMascot
                    subject={subject}
                    mood={mascotMoodFromCharacterMood(mood)}
                    className="h-40 w-40 shrink-0 sm:h-52 sm:w-52 lg:h-60 lg:w-60"
                  />
                  <ChachaMascot mood="encouraging" className="h-24 w-24 shrink-0 sm:h-28 sm:w-28 lg:h-32 lg:w-32" />
                </div>
              ) : (
                <ChachaMascot mood={mood} className="h-44 w-44 sm:h-56 sm:w-56 lg:h-64 lg:w-64" />
              )}
              <SpeechBubble className="max-w-xs">{bubbleLine}</SpeechBubble>
            </div>

            <div className="flex flex-col gap-5">
              <div className="text-center lg:text-left">
                <p className="font-display text-sm font-extrabold tracking-[0.16em] text-brand uppercase">
                  {activity.stopLabel} • {activity.locationName} • Stop {currentIndex + 1} of{" "}
                  {activities.length}
                </p>
                {topic ? (
                  <p className="mt-1 font-display text-sm font-extrabold text-brand-strong">
                    {topic.title} • {LEARNING_PHASE_LABELS[phase]}
                  </p>
                ) : null}
                <h2 className="mt-1 font-display text-2xl font-extrabold text-ink sm:text-3xl">
                  {activity.title}
                </h2>
                <p
                  id="activity-question"
                  className="mt-2 font-display text-2xl leading-snug font-extrabold text-balance text-ink sm:text-4xl"
                >
                  {activity.questionText}
                </p>
                {narration.supported ? (
                  <button
                    type="button"
                    onClick={() => narration.play(speechLine)}
                    disabled={muted || isListening}
                    aria-label={listenLabel}
                    className="mt-3 inline-flex min-h-12 items-center gap-2 rounded-full bg-brand-soft px-5 py-2 font-display text-base font-bold text-brand-strong shadow-card transition hover:bg-brand-soft focus-visible:shadow-focus focus-visible:outline-none disabled:cursor-wait disabled:opacity-70"
                  >
                    <svg viewBox="0 0 24 24" className="size-6 shrink-0" aria-hidden="true" focusable="false">
                      <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" />
                      {narration.speaking ? (
                        <path d="M16.5 8.5a5 5 0 0 1 0 7M18.6 6a8 8 0 0 1 0 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="animate-pulse" />
                      ) : (
                        <path d="M16 8.5c1.2 1 1.2 6 0 7M18.5 6c2 1.8 2 10.2 0 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                      )}
                    </svg>
                    {narration.speaking
                      ? (strings.speakingLabel ?? "Speaking…")
                      : (listenLabel)}
                  </button>
                ) : null}
              </div>

              <fieldset disabled={interactionLocked || isCelebrating || isListening} className="flex min-w-0 justify-center rounded-[1.75rem] bg-surface-muted px-4 py-6 sm:py-8">
                <ActivityVisuals
                  key={activity.id + ":" + run}
                  visual={activity.visual}
                  onChoice={handleChoice}
                  onSpeakForm={!muted && isTeachingStop && !interactionLocked ? narration.play : undefined}
                  answerLocked={isCelebrating}
                  onComplete={isTeachingStop ? handleTeachComplete : undefined}
                />
              </fieldset>

              <p className="text-center font-display text-base font-bold text-muted">
                {visualHint}
              </p>

              {isTeachingStop && !isCelebrating ? (
                <div className="flex flex-col items-center gap-2">
                  <button
                    type="button"
                    onClick={handleTeachNext}
                    disabled={isLastTeachStep && !exploreComplete}
                    className="inline-flex min-h-16 items-center justify-center gap-2 rounded-full bg-accent px-10 font-display text-xl font-extrabold text-on-accent shadow-raised transition hover:-translate-y-0.5 hover:bg-accent focus-visible:shadow-focus focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isLastTeachStep
                      ? phase === "teach"
                        ? "I understand — continue"
                        : "I explored — continue"
                      : phase === "teach"
                        ? "Show me more"
                        : "Next clue"}
                    <span aria-hidden="true">→</span>
                  </button>
                  {isLastTeachStep && needsExploreCompletion && !exploreComplete ? (
                    <p className="text-sm font-bold text-muted">
                      {strings.finishActivityHint ??
                        "Finish the activity on the screen to continue."}
                    </p>
                  ) : null}
                </div>
              ) : showMic ? (
                <div className="flex justify-center">
                  <MicControl
                    isSupported={speech.isSupported}
                    isListening={isListening}
                    transcript={speech.transcript}
                    interimTranscript={speech.interimTranscript}
                    errorKind={speech.errorKind}
                    lastErrorCode={speech.lastErrorCode}
                    disabled={isCelebrating}
                    onStart={handleStartListening}
                    onStop={speech.stopListening}
                  />
                </div>
              ) : null}

              <div className={cn("flex min-h-16 flex-col items-center gap-1", isCelebrating && "animate-rise")}>
                {isCelebrating ? (
                  <>
                    <button
                      ref={continueRef}
                      type="button"
                      onClick={handleContinue}
                      className="inline-flex min-h-16 items-center justify-center gap-2 rounded-full bg-accent px-10 font-display text-xl font-extrabold text-on-accent shadow-raised transition hover:-translate-y-0.5 hover:bg-accent focus-visible:shadow-focus focus-visible:outline-none"
                    >
                      {isLastActivity
                        ? (strings.finishButton ?? "See my stars")
                        : (strings.continueButton ?? "Continue")}
                      <span aria-hidden="true">→</span>
                    </button>
                    <p className="font-display text-sm font-bold text-success">{addressLearner(activity.nextLine, studentName)}</p>
                  </>
                ) : null}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {stage === "complete" ? (
        <CompletionScreen
          xp={xp}
          totalXp={totalXp}
          starsEarned={starsEarned}
          onRestart={handleRestart}
          title={completionTitle ?? strings.completionTitle}
          body={completionBody ?? strings.completionBody}
          companionMascot={
            subject ? (
              <SubjectMascot subject={subject} mood="celebrating" className="h-36 w-36 shrink-0" />
            ) : undefined
          }
        />
      ) : null}
    </div>
  );
}
