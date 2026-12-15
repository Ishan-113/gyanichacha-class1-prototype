"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { ChachaMascot } from "@/components/character/ChachaMascot";
import {
  SubjectMascot,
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
import {
  cancelSpeech,
  isSpeechSynthesisSupported,
  speakText,
} from "@/lib/speech/speak";
import type { CharacterMood, LearningActivity } from "@/types/game";
import { cn } from "@/lib/utils";

const GENTLE_TRY_AGAIN = "Almost there! Let's try together.";
const LISTENING_LINE = "I'm listening… tell me your number!";

function subscribeNoop() {
  return () => {};
}

function getClientTtsSupported(): boolean {
  return isSpeechSynthesisSupported();
}

function getServerTtsSupported(): boolean {
  return false;
}

export function MathAdventure() {
  const progress = useAdventureProgress(MATH_ACTIVITIES);
  const speech = useSpeechRecognition(SPEECH_LANG);
  const [muted, setMuted] = useState(false);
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
  const ttsSupported = useSyncExternalStore(
    subscribeNoop,
    getClientTtsSupported,
    getServerTtsSupported,
  );
  const [isSpeakingQuestion, setIsSpeakingQuestion] = useState(false);
  /** Questions already auto-read this run (auto-recite once per landing). */
  const spokenQuestionIdsRef = useRef<ReadonlySet<string>>(new Set());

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

  const speakQuestion = useCallback(
    (target: LearningActivity) => {
      if (muted) return;
      setIsSpeakingQuestion(true);
      const isTeaching =
        target.phase === "teach" || target.phase === "explore";
      const lines =
        target.teachSteps && target.teachSteps.length > 0
          ? target.teachSteps
          : [target.introLine];
      const step =
        teachStep.activityId === target.id
          ? Math.min(teachStep.step, lines.length - 1)
          : 0;
      const text = isTeaching
        ? (lines[step] ?? target.introLine)
        : `${target.introLine} ${target.questionText}`;
      const started = speakText(text, {
        onEnd: () => setIsSpeakingQuestion(false),
        onError: () => setIsSpeakingQuestion(false),
      });
      if (!started) setIsSpeakingQuestion(false);
    },
    [muted, teachStep],
  );

  // Auto-recite each question once when the child lands on it.
  useEffect(() => {
    if (stage !== "playing" || !activity || muted) return;
    if (spokenQuestionIdsRef.current.has(activity.id)) return;
    spokenQuestionIdsRef.current = new Set([
      ...spokenQuestionIdsRef.current,
      activity.id,
    ]);
    speakQuestion(activity);
  }, [stage, activity, muted, speakQuestion]);

  // Never leave a question being read aloud after leaving the adventure.
  useEffect(() => {
    return () => {
      cancelSpeech();
    };
  }, []);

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
  const topic = mathTopicById(activity?.topicId);

  const mood: CharacterMood = isCelebrating
    ? "celebrating"
    : isListening
      ? "thinking"
      : feedback?.kind === "incorrect"
        ? "encouraging"
        : "idle";

  const bubbleLine = !activity
    ? ""
    : isCelebrating
      ? activity.successLine
      : isTeachingStop
        ? (teachLines[teachStepIndex] ?? activity.introLine)
        : isListening
          ? LISTENING_LINE
          : feedback?.kind === "incorrect"
            ? `${GENTLE_TRY_AGAIN} ${feedback.hint ?? activity.hintLine}`
            : activity.introLine;

  const handleTapAnswer = (value: string) => {
    if (!activity || isCelebrating || isListening) return;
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
    if (activity) setExploreDoneId(activity.id);
  };

  /** Advance a teaching step, or complete the stop (rewarded like a correct answer). */
  const handleTeachNext = () => {
    if (!activity || isCelebrating) return;
    if (!isLastTeachStep) {
      setTeachStep({ activityId: activity.id, step: teachStepIndex + 1 });
      return;
    }
    // Final step is gated on the actual manipulation being complete.
    if (exploreDoneId !== activity.id) return;
    cancelSpeech();
    setIsSpeakingQuestion(false);
    const correct = progress.submitAnswer(String(activity.correctAnswer), "tap", {
      correctMessage: activity.successLine,
      incorrectMessage: GENTLE_TRY_AGAIN,
    });
    if (correct) playSuccessChime(muted);
  };

  const handleStartListening = () => {
    if (!activity || isCelebrating) return;
    cancelSpeech();
    setIsSpeakingQuestion(false);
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

  const handleStartAdventure = () => {
    spokenQuestionIdsRef.current = new Set();
    setExploreDoneId("");
    progress.startAdventure();
  };

  const handleRestart = () => {
    cancelSpeech();
    setIsSpeakingQuestion(false);
    setExploreDoneId("");
    spokenQuestionIdsRef.current = new Set();
    speech.stopListening();
    speech.clearFeedback();
    setSelection(null);
    progress.restart();
  };

  const handleContinue = () => {
    cancelSpeech();
    setIsSpeakingQuestion(false);
    speech.stopListening();
    speech.clearFeedback();
    progress.advance();
  };

  const isLastActivity = activity
    ? currentIndex >= MATH_ACTIVITIES.length - 1
    : false;

  return (
    <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-4 px-3 py-4 sm:px-6 sm:py-6">
      {/* Soft pastel backdrop shapes (decorative only). */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <span className="absolute -top-24 right-[6%] size-72 rounded-full bg-brand-soft blur-3xl" />
        <span className="absolute top-[38%] -left-24 size-72 rounded-full bg-accent-soft blur-3xl" />
      </div>

      <AdventureHud
        xp={xp}
        starsEarnedCount={starsEarnedCount}
        starsTotal={MATH_ACTIVITIES.length}
        muted={muted}
        showRestart={stage === "playing"}
        onToggleMute={() => setMuted((prev) => !prev)}
        onRestart={handleRestart}
      />

      {stage !== "welcome" ? (
        <JourneyMap
          activities={MATH_ACTIVITIES}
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
              {/* Companion column */}
              <div className="flex flex-col items-center gap-4">
                {isTeachingStop ? (
                  <ChachaMascot
                    mood={mood}
                    className="h-44 w-44 shrink-0 sm:h-56 sm:w-56 lg:h-64 lg:w-64"
                  />
                ) : (
                  <SubjectMascot
                    subject="math"
                    mood={mascotMoodFromCharacterMood(mood)}
                    className="h-44 w-44 shrink-0 sm:h-56 sm:w-56 lg:h-64 lg:w-64"
                  />
                )}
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
                    {MATH_STRINGS.progressLabel(currentIndex + 1, MATH_ACTIVITIES.length)}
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
                  <p className="sr-only">{activity.questionSpoken}</p>
                  {ttsSupported ? (
                    <button
                      type="button"
                      onClick={() => speakQuestion(activity)}
                      disabled={isSpeakingQuestion}
                      aria-label={MATH_STRINGS.listenToQuestion}
                      className="mt-3 inline-flex min-h-12 items-center gap-2 rounded-full bg-brand-soft px-5 py-2 font-display text-base font-bold text-brand-strong shadow-card transition hover:bg-brand-soft focus-visible:shadow-focus focus-visible:outline-none disabled:cursor-wait disabled:opacity-70"
                    >
                      <svg viewBox="0 0 24 24" className="size-6 shrink-0" aria-hidden="true" focusable="false">
                        <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" />
                        {isSpeakingQuestion ? (
                          <path d="M16.5 8.5a5 5 0 0 1 0 7M18.6 6a8 8 0 0 1 0 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="animate-pulse" />
                        ) : (
                          <path d="M16 8.5c1.2 1 1.2 6 0 7M18.5 6c2 1.8 2 10.2 0 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                        )}
                      </svg>
                      {isSpeakingQuestion
                        ? MATH_STRINGS.speakingQuestion
                        : MATH_STRINGS.listenToQuestion}
                    </button>
                  ) : null}
                </div>

                <div className="flex justify-center rounded-[1.75rem] bg-surface-muted px-4 py-6 sm:py-8">
                  <ActivityVisuals
                    key={activity.id}
                    visual={activity.visual}
                    onChoice={handleTapAnswer}
                    onComplete={isTeachingStop ? handleTeachComplete : undefined}
                  />
                </div>

                <p className="text-center font-display text-base font-bold text-muted">
                  {isTeachingStop && phase === "teach"
                    ? "Look and tap along with Chacha"
                    : isTeachingStop
                      ? "Explore — tap and play with it"
                      : activity.visual.type === "groups"
                        ? MATH_STRINGS.groupsHintTap
                        : activity.visual.type === "count"
                          ? MATH_STRINGS.countHintTap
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
                ) : (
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
                )}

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
                      <p className="font-display text-sm font-bold text-success">{activity.nextLine}</p>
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
