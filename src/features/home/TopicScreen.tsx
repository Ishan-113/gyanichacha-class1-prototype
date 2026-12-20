"use client";

import { useEffect, useState } from "react";
import { SubjectMascot, teacherListenLabel } from "@/components/character/SubjectMascot";
import { getTestActivities, getTopic } from "@/lib/progress/catalog";
import { getAttempts, getTopicProgress } from "@/lib/progress/progress";
import type { ProgressState, SubjectId } from "@/lib/progress/types";

import { playLessonSpeech, stopLessonSpeech } from "@/lib/speech/recordedLessonSpeech";

function HindiNotes({ text }: { text: string }) {
  const [status, setStatus] = useState<"idle" | "playing" | "unavailable">("idle");
  useEffect(() => () => stopLessonSpeech(), []);

  function toggleNotes() {
    if (status === "playing") {
      stopLessonSpeech();
      setStatus("idle");
      return;
    }
    setStatus("playing");
    const unavailable = () => setStatus("unavailable");
    if (!playLessonSpeech("hindi", text, {
      lang: "hi-IN",
      requireMatchingVoice: true,
      onEnd: () => setStatus("idle"),
      onError: unavailable,
    })) unavailable();
  }

  return (
    <section lang="hi" className="rounded-[2rem] border border-border bg-surface px-6 py-6 shadow-card">
      <h2 className="font-display text-2xl font-extrabold text-ink">छोटे नोट्स</h2>
      <p className="mt-2 text-lg font-semibold text-ink-soft">{text}</p>
      <button type="button" onClick={toggleNotes} className="mt-3 min-h-12 rounded-full bg-brand-soft px-5 font-display font-bold text-brand-strong focus-visible:shadow-focus">
        {status === "playing" ? "आवाज़ रोको" : teacherListenLabel("hindi")}
      </button>
      {status === "unavailable" ? (
        <p role="status" className="mt-2 text-sm font-semibold text-muted">हिंदी की आवाज़ उपलब्ध नहीं है। किसी बड़े से ये नोट्स पढ़ने को कहो।</p>
      ) : null}
    </section>
  );
}

export function TopicScreen({
  subjectId,
  topicId,
  state,
  studentId,
  onStartLesson,
  onStartTest,
}: {
  subjectId: SubjectId;
  topicId: string;
  state: ProgressState;
  studentId: string;
  onStartLesson: () => void;
  onStartTest: () => void;
}) {
  const { subject, topic } = getTopic(subjectId, topicId);
  const hindiNotes = subjectId === "hindi" ? topic.description : undefined;

  const progress = getTopicProgress(state, studentId, subjectId, topicId);
  const attempts = getAttempts(state, studentId, subjectId, topicId);
  const testActs = getTestActivities(subjectId, topicId);
  const [showHistory, setShowHistory] = useState(false);

  const testUnlocked = !!progress?.testUnlocked;
  const lessonDone = !!progress?.lessonCompleted;

  return (
    <main className="flex flex-col gap-6">
      <section className="overflow-hidden rounded-[2rem] border border-border bg-surface px-6 py-7 shadow-raised sm:px-8">
        <div className="grid gap-6 lg:grid-cols-[auto_1fr]">
          <div className="flex justify-center">
            <SubjectMascot subject={subject.mascot} mood="happy" className="h-36 w-36 sm:h-44 sm:w-44" />
          </div>
          <div>
            <p className="font-display text-sm font-extrabold tracking-[0.16em] text-brand uppercase">{subject.title} • Topic</p>
            <h1 className="mt-1 font-display text-4xl font-extrabold text-ink sm:text-5xl">{topic.title}</h1>
            <p className="mt-3 max-w-2xl text-lg font-semibold leading-relaxed text-ink-soft">{topic.description}</p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button type="button" onClick={onStartLesson} className="inline-flex min-h-14 items-center justify-center rounded-full bg-brand px-7 font-display text-lg font-extrabold text-white shadow-card focus-visible:shadow-focus focus-visible:outline-none">
                {lessonDone ? "Learn again" : "Start lesson"}
              </button>
              {testUnlocked && testActs.length > 0 ? (
                <button type="button" onClick={onStartTest} className="inline-flex min-h-14 items-center justify-center rounded-full border-2 border-brand/30 bg-brand-soft px-6 font-display text-lg font-extrabold text-brand-strong focus-visible:shadow-focus focus-visible:outline-none">
                  Friendly check
                </button>
              ) : null}
            </div>
            {!testUnlocked && testActs.length > 0 ? <p className="mt-2 text-sm font-semibold text-muted">Learn first, then try a friendly check.</p> : null}
          </div>
        </div>
      </section>

      {hindiNotes ? <HindiNotes key={topicId} text={hindiNotes} /> : null}

      <section className="rounded-[2rem] border border-border bg-surface px-6 py-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-ink">My test scores</h2>
            <p className="text-sm font-semibold text-muted">Every try is saved. Your best score stays.</p>
          </div>
          {attempts.length > 0 ? (
            <button type="button" onClick={() => setShowHistory((v) => !v)} className="rounded-full border border-border bg-surface px-4 py-2 font-display text-sm font-bold text-ink shadow-card hover:border-brand/40 focus-visible:shadow-focus focus-visible:outline-none">
              {showHistory ? "Hide history" : "Show history"}
            </button>
          ) : null}
        </div>
        {attempts.length === 0 ? (
          <div className="mt-4 rounded-2xl bg-surface-muted px-5 py-6 text-center">
            <p className="font-display text-lg font-extrabold text-ink">No test tries yet</p>
            <p className="mt-1 text-sm font-semibold text-muted">Finish the lesson, then take the test. You can try as many times as you want.</p>
          </div>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl bg-accent-soft px-5 py-4 text-center">
              <p className="font-display text-3xl font-extrabold text-accent-strong">{progress?.bestScore ?? 0}%</p>
              <p className="text-sm font-bold text-ink">Best score</p>
            </div>
            <div className="rounded-2xl bg-brand-soft px-5 py-4 text-center">
              <p className="font-display text-3xl font-extrabold text-brand-strong">{progress?.latestScore ?? 0}%</p>
              <p className="text-sm font-bold text-ink">Latest score</p>
            </div>
            <div className="rounded-2xl bg-success-soft px-5 py-4 text-center">
              <p className="font-display text-3xl font-extrabold text-success">{progress?.attemptsCount ?? 0}</p>
              <p className="text-sm font-bold text-ink">Tries</p>
            </div>
          </div>
        )}
        {showHistory && attempts.length > 0 ? (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[420px] border-collapse text-left">
              <thead>
                <tr className="border-b border-border text-sm font-extrabold text-muted">
                  <th className="px-3 py-2">Try</th>
                  <th className="px-3 py-2">Score</th>
                  <th className="px-3 py-2">Correct</th>
                  <th className="px-3 py-2">When</th>
                </tr>
              </thead>
              <tbody>
                {[...attempts].reverse().map((a) => (
                  <tr key={a.attemptId} className="border-b border-border/60 text-sm font-semibold text-ink">
                    <td className="px-3 py-3 font-display font-extrabold">Try {a.attemptNumber}</td>
                    <td className="px-3 py-3"><span className={`rounded-full px-2.5 py-1 font-bold ${a.score >= 80 ? "bg-success-soft text-success" : a.score >= 60 ? "bg-accent-soft text-accent-strong" : "bg-warning-soft text-warning"}`}>{a.score}%</span></td>
                    <td className="px-3 py-3">{a.correctAnswers} / {a.totalQuestions}</td>
                    <td className="px-3 py-3 text-muted">{new Date(a.completedAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>
    </main>
  );
}
