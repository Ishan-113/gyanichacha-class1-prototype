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
} from "@/components/character/SubjectMascot";
import { SpeechBubble } from "@/components/character/SpeechBubble";
import { AdventureHud } from "@/components/game/AdventureHud";
import { AnswerGrid } from "@/components/game/AnswerGrid";
import { CompletionScreen } from "@/components/game/CompletionScreen";
import { JourneyMap } from "@/components/game/JourneyMap";
import { MicControl } from "@/components/game/MicControl";
import { WelcomeScreen } from "@/components/game/WelcomeScreen";
import { SPEECH_LANG } from "@/config";
import { MATH_ACTIVITIES } from "@/features/math/activities";
import { LEARNING_PHASE_LABELS, mathTopicById } from "@/features/math/topics";
import { ActivityVisuals } from "@/features/math/ActivityVisuals";
import { MATH_STRINGS } from "@/features/math/strings";
import { useAdventureProgress } from "@/lib/game/useAdventureProgress";
import { playGentlePop, playSuccessChime } from "@/lib/sound";
import { useSpeechRecognition } from "@/lib/speech/useSpeechRecognition";
import { findRecordedClip } from "@/lib/speech/recordedLessonSpeech";
import { addressLearner, useLessonNarration } from "@/lib/speech/useLessonNarration";
import type { CharacterMood, LearningActivity } from "@/types/game";
import { cn } from "@/lib/utils";

const GENTLE_TRY_AGAIN = "Almost there! Let's try together.";
const LISTENING_LINE = "I'm listening… tell me your number!";

export interface MathAdventureProps {
  readonly activities?: readonly LearningActivity[];
  readonly onFinish?: (result: { xp: number; totalXp: number; starsEarned: readonly boolean[]; completedIds: readonly string[] }) => void;
  readonly onExit?: () => void;
  readonly heading?: string;
  readonly autoStart?: boolean;
  readonly studentName?: string;
  readonly completionTitle?: string;
  readonly completionBody?: string;
}

export function MathAdventure({ activities = MATH_ACTIVITIES, onFinish, onExit, heading, autoStart, completionTitle, completionBody, studentName }: MathAdventureProps = {}) {
  const progress = useAdventureProgress(activities);
  const speech = useSpeechRecognition(SPEECH_LANG);
  const [muted, setMuted] = useState(false);
  const [run, setRun] = useState(0);
  // Tagged with the activity it belongs to, so moving to the next stop
  // automatically shows no stale pick — no effect needed.
  const [selection, setSelection] = useState<{
    readonly activityId: string;
    readonly value: string;
  } | null>(null);
  // Teaching-step position, tagged with its activity like `selection` above.
  const [teachStep, setTeachStep] = useState<{
    readonly activityId: string;
    readonly step: number;
  }>({ activityId: "", step: 0 });
  // Set when the child actually completes the manipulation on a
  // teach/explore stop (counted all / revealed sequence / joined all).
  const [exploreDoneId, setExploreDoneId] = useState<string>("");
  const continueRef = useRef<HTMLButtonElement | null>(null);
  const [searchDoneId, setSearchDoneId] = useState<string>("");
  useEffect(() => {
    if (autoStart) {
      progress.startAdventure();
    }
    // only on mount / autoStart toggle
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart]);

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

  const isListening = speech.status === "listening";
  const starsEarnedCount = starsEarned.filter(Boolean).length;
  const selectedValue =
    selection && activity && selection.activityId === activity.id
      ? selection.value
      : null;

  // Move focus to Continue when a celebration begins (keyboard/SR friendly).
  useEffect(() => {
    if (isCelebrating) continueRef.current?.focus();
  }, [isCelebrating]);

  const phase = activity?.phase ?? "practice";
  const isTeachingStop =
    !!activity && (phase === "teach" || phase === "explore");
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
  const topic = mathTopicById(activity?.topicId);
  const countAfterSearch = activity?.visual.type === "find-scene" && /^\d+$/.test(activity.correctAnswer);
  const needsSearch = countAfterSearch && searchDoneId !== activity?.id;
  const question = countAfterSearch && !needsSearch ? "How many apples did you find?" : activity?.questionText;

  const mood: CharacterMood = isCelebrating
    ? "celebrating"
    : isListening
      ? "thinking"
      : feedback?.kind === "incorrect"
        ? "encouraging"
        : "idle";

  const rawBubbleLine = !activity
    ? ""
    : isCelebrating
      ? activity.successLine
      : isTeachingStop
        ? (teachLines[teachStepIndex] ?? activity.introLine)
        : isListening
          ? LISTENING_LINE
          : feedback?.kind === "incorrect"
            ? `${GENTLE_TRY_AGAIN} ${feedback.hint ?? activity.hintLine}`
            : countAfterSearch && !needsSearch ? "Now count the apples you found." : activity.introLine;

  const bubbleLine = addressLearner(rawBubbleLine, studentName);
  // Fixed narration can use the recorded voice while the visible bubble keeps the learner name.
  const lineForPlayback = (line: string) => findRecordedClip("math", line) ? line : addressLearner(line, studentName);
  const speechLine = !activity ? "" : lineForPlayback(isTeachingStop || isCelebrating || feedback?.kind === "incorrect"
    ? rawBubbleLine
    : countAfterSearch && !needsSearch ? "How many apples did you find? Tap a number." : activity.questionSpoken);
  const narrationKey = stage === "playing" && activity && !isListening
    ? isCelebrating ? `${activity.id}:success`
      : isTeachingStop ? `${activity.id}:step:${teachStepIndex}`
      : feedback?.kind === "incorrect" ? `${activity.id}:retry:${progress.attemptsOnCurrent}`
      : `${activity.id}:question${countAfterSearch && !needsSearch ? ":count" : ""}`
    : undefined;
  const narration = useLessonNarration(narrationKey && run + ":" + narrationKey, speechLine, muted || isListening, SPEECH_LANG, "math");

  const handleTapAnswer = (value: string) => {
    if (!activity || isTeachingStop || needsSearch || isCelebrating || isListening) return;
    speech.clearFeedback(); // stale voice errors must not linger over tap play
    setSelection({ activityId: activity.id, value });
    const correct = progress.submitAnswer(String(value), "tap", {
      correctMessage: activity.successLine,
      incorrectMessage: GENTLE_TRY_AGAIN,
    });
    if (correct) playSuccessChime(muted);
    else playGentlePop(muted);
  };

  const handleTeachComplete = () => {
    if (activity && !interactionLocked) setExploreDoneId(activity.id);
  };

  /** Advance a teaching step, or complete the stop (rewarded like a correct answer). */
  const handleTeachNext = () => {
    if (!activity || isCelebrating) return;
    if (!isLastTeachStep) {
      const nextStep = teachStepIndex + 1;
      setTeachStep({ activityId: activity.id, step: nextStep });
      narration.play(lineForPlayback(teachLines[nextStep] ?? activity.introLine), run + ":" + activity.id + ":step:" + nextStep);
      return;
    }
    // Final step is gated on the actual manipulation being complete.
    if (exploreDoneId !== activity.id) return;
    narration.stop();
    const correct = progress.submitAnswer(String(activity.correctAnswer), "tap", {
      correctMessage: activity.successLine,
      incorrectMessage: GENTLE_TRY_AGAIN,
    });
    if (correct) playSuccessChime(muted);
  };

  const handleStartListening = () => {
    if (!activity || isTeachingStop || needsSearch || isCelebrating) return;
    narration.stop();
    speech.clearFeedback();
    setSelection(null);
    speech.startListening((rawTranscript) => {
      const correct = progress.submitAnswer(rawTranscript, "voice", {
        correctMessage: activity.successLine,
        incorrectMessage: GENTLE_TRY_AGAIN,
      });
      if (correct) {
        setSelection({ activityId: activity.id, value: activity.correctAnswer });
        playSuccessChime(muted);
      } else {
        playGentlePop(muted);
      }
    });
  };

  const resetLesson = () => {
    narration.reset();
    setTeachStep({ activityId: "", step: 0 });
    setSearchDoneId("");
    setExploreDoneId("");
    setSelection(null);
  };

  const handleStartAdventure = () => {
    resetLesson();
    progress.startAdventure();
  };

  const handleRestart = () => {
    setRun((prev) => prev + 1);
    resetLesson();
    speech.stopListening();
    speech.clearFeedback();
    progress.restart();
  };

  const handleContinue = () => {
    narration.stop();
    speech.stopListening();
    speech.clearFeedback();
    progress.advance();
  };

  const isLastActivity = activity
    ? currentIndex >= activities.length - 1
    : false;

  const finishReportedRef = useRef(false);
  useEffect(() => {
    if (stage === "complete" && !finishReportedRef.current) {
      finishReportedRef.current = true;
      onFinish?.({ xp, totalXp, starsEarned, completedIds: activities.filter((_, i) => starsEarned[i]).map((a) => a.id) });
    }
    if (stage !== "complete") finishReportedRef.current = false;
  }, [stage, onFinish, xp, totalXp, starsEarned, activities]);

  return (
    <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-4 px-3 py-4 sm:px-6 sm:py-6">
      {(heading || onExit) ? (
        <div className="flex items-center justify-between gap-3">
          {heading ? <p className="font-display text-lg font-extrabold text-ink">{heading}</p> : <span />}
          {onExit ? <button type="button" onClick={onExit} className="rounded-full border border-border bg-surface px-4 py-2 font-display text-sm font-bold text-ink shadow-card">Back</button> : null}
        </div>
      ) : null}
      {/* Soft pastel backdrop shapes (decorative only). */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <span className="absolute -top-24 right-[6%] size-72 rounded-full bg-brand-soft blur-3xl" />
        <span className="absolute top-[38%] -left-24 size-72 rounded-full bg-accent-soft blur-3xl" />
      </div>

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

      {stage !== "welcome" ? (
        <JourneyMap
          activities={activities}
          currentIndex={currentIndex}
          completed={starsEarned}
          isComplete={stage === "complete"}
        />
      ) : null}

      <main className="flex flex-col gap-4">
        {stage === "welcome" ? (
          <WelcomeScreen
            onStart={handleStartAdventure}
            companionMascot={
              <SubjectMascot subject="math" mood="curious" className="h-28 w-28 shrink-0" />
            }
          />
        ) : null}

        {stage === "playing" && activity ? (
          <section
            aria-labelledby="activity-question"
            className="animate-rise overflow-hidden rounded-[2rem] border border-border bg-surface shadow-raised"
          >
            <div className="grid gap-6 p-5 sm:p-8 lg:grid-cols-[330px_1fr] lg:gap-8">
              <div className="flex flex-col items-center gap-4">
                <div className="flex items-end justify-center gap-1">
                  <SubjectMascot
                    subject="math"
                    mood={mascotMoodFromCharacterMood(mood)}
                    className="h-40 w-40 shrink-0 sm:h-52 sm:w-52 lg:h-60 lg:w-60"
                  />
                  <ChachaMascot mood="encouraging" className="h-24 w-24 shrink-0 sm:h-28 sm:w-28 lg:h-32 lg:w-32" />
                </div>
                <SpeechBubble className="w-full max-w-sm">
                  <span aria-live="polite">{bubbleLine}</span>
                </SpeechBubble>

                <div aria-live="polite" role="status" className="w-full max-w-sm">
                  {feedback?.kind === "correct" ? (
                    <p className="rounded-2xl bg-success-soft px-4 py-3 text-center font-display text-base font-bold text-success">
                      {feedback.heardText
                        ? `${MATH_STRINGS.youSaid} “${feedback.heardText}” — ${MATH_STRINGS.heardCorrect} `
                        : ""}
                      +{activity.xpReward} {MATH_STRINGS.xpLabel}!
                    </p>
                  ) : feedback?.kind === "incorrect" ? (
                    <p className="rounded-2xl bg-warning-soft px-4 py-3 text-center font-display text-base font-bold text-warning">
                      {feedback.heardText
                        ? `${MATH_STRINGS.youSaid} “${feedback.heardText}”. ${MATH_STRINGS.heardTryAgain}`
                        : MATH_STRINGS.heardTryAgain}
                    </p>
                  ) : null}
                </div>
              </div>

              {/* Challenge column */}
              <div className="flex flex-col gap-5">
                <div className="text-center lg:text-left">
                  <p className="font-display text-sm font-extrabold tracking-[0.16em] text-brand uppercase">
                    {activity.stopLabel} • {activity.locationName} •{" "}
                    {MATH_STRINGS.progressLabel(currentIndex + 1, activities.length)}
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
                    {question}
                  </p>

                  {narration.supported ? (
                    <button
                      type="button"
                      onClick={() => narration.play(speechLine)}
                      disabled={muted || isListening}
                      aria-label={teacherListenLabel("math")}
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
                        ? MATH_STRINGS.speakingQuestion
                        : teacherListenLabel("math")}
                    </button>
                  ) : null}
                </div>

                <fieldset disabled={interactionLocked || isCelebrating || isListening} className="flex min-w-0 justify-center rounded-[1.75rem] bg-surface-muted px-4 py-6 sm:py-8">
                  <ActivityVisuals
                    key={activity.id + ":" + run}
                    visual={activity.visual}
                    onChoice={countAfterSearch ? (value) => {
                      if (value === "found" && needsSearch) {
                        setSearchDoneId(activity.id);
                        narration.play("How many apples did you find? Tap a number.", run + ":" + activity.id + ":question:count");
                      }
                    } : handleTapAnswer}
                    hideFindCount={countAfterSearch}
                    answerLocked={isCelebrating}
                    onComplete={isTeachingStop ? handleTeachComplete : undefined}
                  />
                </fieldset>

                <p className="text-center font-display text-base font-bold text-muted">
                  {interactionLocked ? "Look and listen first."
                    : countAfterSearch ? (needsSearch ? "Tap each apple you see." : "Count the apples you found, then tap a number.")
                    : isTeachingStop && phase === "teach"
                    ? "Look and tap along with " + SUBJECT_MASCOT_META.math.name
                    : isTeachingStop
                      ? "Explore — tap and play with it"
                      : activity.visual.type === "groups"
                        ? MATH_STRINGS.groupsHintTap
                        : activity.visual.type === "count"
                          ? MATH_STRINGS.countHintTap
                          : activity.visual.type === "ten-frame"
                            ? "Build your answer. Then tap Check."
                            : MATH_STRINGS.tapPrompt}
                </p>

                {isTeachingStop && !isCelebrating ? (
                  <div className="flex flex-col items-center gap-2">
                    <button
                      type="button"
                      onClick={handleTeachNext}
                      disabled={isLastTeachStep && exploreDoneId !== activity.id}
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
                    {isLastTeachStep && exploreDoneId !== activity.id ? (
                      <p className="text-sm font-bold text-muted">
                        Finish the activity on the screen to continue.
                      </p>
                    ) : null}
                  </div>
                ) : !isTeachingStop && !needsSearch && !isCelebrating && activity.visual.type !== "ten-frame" && activity.visual.type !== "pattern" ? (
                <div className="grid items-start gap-5 md:grid-cols-[auto_1fr] md:gap-8">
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
                  <div className="flex flex-col gap-3 pt-1">
                    <p className="text-center font-display text-base font-bold text-muted md:text-left">
                      {MATH_STRINGS.chooseAnswer}
                    </p>
                    <AnswerGrid
                      options={activity.options}
                      correctAnswer={activity.correctAnswer}
                      selectedValue={selectedValue}
                      celebrating={isCelebrating}
                      disabled={isCelebrating}
                      onSelect={handleTapAnswer}
                    />
                  </div>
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
                        {isLastActivity ? MATH_STRINGS.finishButton : MATH_STRINGS.continueButton}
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
            title={completionTitle}
            body={completionBody}
            companionMascot={
              <SubjectMascot subject="math" mood="celebrating" className="h-36 w-36 shrink-0" />
            }
          />
        ) : null}
      </main>

      <footer className="pb-2 text-center text-sm font-semibold text-muted">
        GyaniChacha prototype — progress stays on this device. Production XP must be validated by a
        backend.
      </footer>
    </div>
  );
}
