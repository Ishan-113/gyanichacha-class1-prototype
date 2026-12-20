"use client";

import { useEffect, useRef, useState } from "react";
import { AppFrame } from "@/components/app/AppFrame";
import { ChildNav } from "@/components/app/ChildNav";
import { HomeScreen } from "@/features/home/HomeScreen";
import { SubjectScreen } from "@/features/home/SubjectScreen";
import { TopicScreen } from "@/features/home/TopicScreen";
import { MathAdventure } from "@/features/math/MathAdventure";
import { ChoiceAdventure, type ChoiceAdventureStrings } from "@/components/game/ChoiceAdventure";
import { ENGLISH_TOPICS } from "@/features/english/topics";
import { EVS_TOPICS } from "@/features/evs/topics";
import { HINDI_TOPICS } from "@/features/hindi/topics";
import { getLessonActivities, getTestActivities, getSubject, getTopic } from "@/lib/progress/catalog";
import { useProgress } from "@/lib/progress/useProgress";
import type { SubjectId } from "@/lib/progress/types";
import { getAttempts, getOverallSummary, getSubjectProgressSummary, getTopicStatus, getUnlockedAchievements, getWeakTopics } from "@/lib/progress/progress";
import { SUBJECTS } from "@/lib/progress/catalog";
import { SubjectMascot, SUBJECT_MASCOT_META } from "@/components/character/SubjectMascot";

type Screen =
  | { kind: "home" }
  | { kind: "subject"; subjectId: SubjectId }
  | { kind: "topic"; subjectId: SubjectId; topicId: string }
  | { kind: "lesson"; subjectId: SubjectId; topicId: string }
  | { kind: "test"; subjectId: SubjectId; topicId: string }
  | { kind: "result"; subjectId: SubjectId; topicId: string; score: number; correct: number; total: number; attemptNumber: number }
  | { kind: "dashboard" }
  | { kind: "parent" };

const ENGLISH_STRINGS: ChoiceAdventureStrings = {
  welcomeTitle: "English Adventure",
  welcomeSubtitle: "Class 1 English",
  welcomeLine: "Let's learn English sounds, words and sentences together!",
  welcomeBody: "Listen, tap and play with words.",
  topicsHeading: "What you will learn",
  startButton: "Start",
  howToTap: "Tap the picture or word that fits.",
  howToListen: "You can also listen to " + SUBJECT_MASCOT_META.english.name + ".",
  howToSafe: "Wrong answers are okay. Try again!",
  completionTitle: "English star!",
  completionBody: "You finished this English adventure. Great learning!",
  tapPicturePrompt: "Tap the right picture",
  tapLetterPrompt: "Tap the right letter",
  continueButton: "Continue",
  finishButton: "See my stars",
  finishActivityHint: "Finish the activity on the screen to continue.",
};

const EVS_STRINGS: ChoiceAdventureStrings = {
  welcomeTitle: "EVS Adventure",
  welcomeSubtitle: "Class 1 EVS",
  welcomeLine: "Let's explore the world around us!",
  welcomeBody: "Learn about me, family, animals, plants and our world.",
  topicsHeading: "What you will learn",
  startButton: "Start",
  howToTap: "Tap the right picture or answer.",
  howToListen: "You can also listen to " + SUBJECT_MASCOT_META.evs.name + ".",
  howToSafe: "Wrong answers are okay. Try again!",
  completionTitle: "EVS explorer!",
  completionBody: "You finished this EVS adventure. You are a great explorer!",
  tapPicturePrompt: "Tap the right picture",
  tapLetterPrompt: "Tap the right answer",
  continueButton: "Continue",
  finishButton: "See my stars",
  finishActivityHint: "Finish the activity on the screen to continue.",
};

const HINDI_STRINGS: ChoiceAdventureStrings = {
  speakingLabel: "मोरू बोल रहा है…",
  retryLine: "कोई बात नहीं। चलो, फिर से कोशिश करें।",
  listeningLine: "मैं सुन रहा हूँ। अपना जवाब बोलो।",
  welcomeTitle: "हिन्दी सफर",
  welcomeSubtitle: "कक्षा 1 हिन्दी",
  welcomeLine: "चलो, अक्षर, शब्द और वाक्य सीखें!",
  welcomeBody: "सुनो, छुओ और खेल-खेल में हिन्दी सीखो।",
  topicsHeading: "हम क्या सीखेंगे",
  startButton: "शुरू करें",
  howToTap: "सही चित्र या अक्षर छुओ।",
  howToListen: "मोरू की बात ध्यान से सुनो।",
  howToSafe: "गलती ठीक है। फिर से कोशिश करो!",
  completionTitle: "हिन्दी सितारा!",
  completionBody: "तुमने यह हिन्दी सफर पूरा किया। बहुत बढ़िया!",
  tapPicturePrompt: "सही चित्र छुओ",
  tapLetterPrompt: "सही अक्षर छुओ",
  continueButton: "आगे बढ़ो",
  finishButton: "मेरे तारे देखो",
  finishActivityHint: "आगे बढ़ने के लिए स्क्रीन पर गतिविधि पूरी करो।",
};

export function SubjectHome() {
  const { state, hydrated, activeStudent, completeLesson, submitTest, switchStudent, addStudent, clearAll } = useProgress();
  const [screen, setScreen] = useState<Screen>({ kind: "home" });
  const [newName, setNewName] = useState("");

  useEffect(() => { window.scrollTo(0, 0); }, [screen]);

  const tone = screen.kind === "subject" || screen.kind === "topic" || screen.kind === "lesson" || screen.kind === "test" || screen.kind === "result"
    ? screen.subjectId
    : "default";

  function goHome() { setScreen({ kind: "home" }); }
  function goSubject(subjectId: SubjectId) { setScreen({ kind: "subject", subjectId }); }
  function goTopic(subjectId: SubjectId, topicId: string) { setScreen({ kind: "topic", subjectId, topicId }); }

  const nav = (title?: string, subtitle?: string, back?: () => void) => (
    <ChildNav onHome={goHome} onBack={back} title={title} subtitle={subtitle} rightSlot={
      <div className="flex items-center gap-2 rounded-full bg-surface-muted px-3 py-2">
        <span className="text-sm font-bold text-ink">👤 {activeStudent.name}</span>
        <button type="button" onClick={() => setScreen({ kind: "parent" })} className="rounded-full bg-surface px-2.5 py-1 text-xs font-extrabold text-brand shadow-card">Switch</button>
      </div>
    } />
  );

  if (!hydrated) {
    return <AppFrame><div className="flex min-h-[60vh] items-center justify-center"><p className="font-display text-xl font-extrabold text-muted">Loading GyaniChacha...</p></div></AppFrame>;
  }

  if (screen.kind === "home") {
    return (
      <AppFrame tone={tone}>
        <HomeScreen
          state={state}
          studentName={activeStudent.name}
          onOpenSubject={goSubject}
          onOpenDashboard={() => setScreen({ kind: "dashboard" })}
          onOpenParent={() => setScreen({ kind: "parent" })}
        />
      </AppFrame>
    );
  }

  if (screen.kind === "subject") {
    const subject = getSubject(screen.subjectId);
    return (
      <AppFrame tone={screen.subjectId}>
        {nav(subject.title, "Pick a topic", goHome)}
        <SubjectScreen subjectId={screen.subjectId} state={state} studentId={activeStudent.id} onOpenTopic={(topicId) => goTopic(screen.subjectId, topicId)} />
      </AppFrame>
    );
  }

  if (screen.kind === "topic") {
    const { subject, topic } = getTopic(screen.subjectId, screen.topicId);
    return (
      <AppFrame tone={screen.subjectId}>
        {nav(topic.title, subject.title, () => goSubject(screen.subjectId))}
        <TopicScreen
          subjectId={screen.subjectId}
          topicId={screen.topicId}
          state={state}
          studentId={activeStudent.id}
          onStartLesson={() => setScreen({ kind: "lesson", subjectId: screen.subjectId, topicId: screen.topicId })}
          onStartTest={() => setScreen({ kind: "test", subjectId: screen.subjectId, topicId: screen.topicId })}
        />
      </AppFrame>
    );
  }

  if (screen.kind === "lesson") {
    const { subject, topic } = getTopic(screen.subjectId, screen.topicId);
    const lessonActivities = getLessonActivities(screen.subjectId, screen.topicId);
    const handleFinish = () => {
      completeLesson(screen.subjectId, screen.topicId);
      setScreen({ kind: "topic", subjectId: screen.subjectId, topicId: screen.topicId });
    };
    return (
      <AppFrame tone={screen.subjectId}>
        {nav(`${topic.title} — Lesson`, subject.title, () => goTopic(screen.subjectId, screen.topicId))}
        <LessonRunner
          studentName={activeStudent.name}
          subjectId={screen.subjectId}
          topicId={screen.topicId}
          activities={lessonActivities}
          mode="lesson"
          onFinish={handleFinish}
        />
      </AppFrame>
    );
  }

  if (screen.kind === "test") {
    const { subject, topic } = getTopic(screen.subjectId, screen.topicId);
    const testActivities = getTestActivities(screen.subjectId, screen.topicId);
    return (
      <AppFrame tone={screen.subjectId}>
        {nav(`${topic.title} — Test`, subject.title, () => goTopic(screen.subjectId, screen.topicId))}
        <LessonRunner
          studentName={activeStudent.name}
          subjectId={screen.subjectId}
          topicId={screen.topicId}
          activities={testActivities}
          mode="test"
          onFinish={(result) => {
            const correct = result?.correct ?? 0;
            const total = result?.total ?? testActivities.length;
            const score = total > 0 ? Math.round((correct / total) * 100) : 0;
            // record attempt
            const prevAttempts = getAttempts(state, activeStudent.id, screen.subjectId, screen.topicId).length;
            // We need to call submitTest which updates state; but we also need the attempt number for display.
            // submitTest uses current state; we compute score ourselves consistently.
            submitTest(screen.subjectId, screen.topicId, correct, total);
            setScreen({ kind: "result", subjectId: screen.subjectId, topicId: screen.topicId, score, correct, total, attemptNumber: prevAttempts + 1 });
          }}
        />
      </AppFrame>
    );
  }

  if (screen.kind === "result") {
    const { subject, topic } = getTopic(screen.subjectId, screen.topicId);
    const attempts = getAttempts(state, activeStudent.id, screen.subjectId, screen.topicId);
    const best = attempts.reduce((m, a) => Math.max(m, a.score), screen.score);
    const passed = screen.score >= 60;
    const currentTopicIndex = subject.topics.findIndex((candidate) => candidate.id === topic.id);
    const nextTopic = subject.topics[currentTopicIndex + 1];
    return (
      <AppFrame tone={screen.subjectId}>
        {nav("Test Result", `${subject.title} • ${topic.title}`, () => goTopic(screen.subjectId, screen.topicId))}
        <main className="mx-auto max-w-3xl">
          <section className="rounded-[2rem] border border-border bg-surface px-6 py-10 text-center shadow-raised sm:px-10">
            <div className="flex justify-center"><SubjectMascot subject={screen.subjectId} mood={passed ? "celebrating" : "encouraging"} className="h-40 w-40" /></div>
            <p className="mt-4 font-display text-sm font-extrabold tracking-[0.16em] text-brand uppercase">Topic test result</p>
            <h1 className="mt-1 font-display text-4xl font-extrabold text-ink">{passed ? "Great try!" : "Good effort!"}</h1>
            <p className="mt-3 text-lg font-semibold text-ink-soft">{passed ? "You are learning well. Keep it up!" : "Let's practise a bit more and try again. You can do it!"}</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl bg-accent-soft px-5 py-4"><p className="font-display text-4xl font-extrabold text-accent-strong">{screen.score}%</p><p className="text-sm font-bold text-ink">Your score</p></div>
              <div className="rounded-2xl bg-brand-soft px-5 py-4"><p className="font-display text-4xl font-extrabold text-brand-strong">{screen.correct}/{screen.total}</p><p className="text-sm font-bold text-ink">Correct answers</p></div>
              <div className="rounded-2xl bg-success-soft px-5 py-4"><p className="font-display text-4xl font-extrabold text-success">{best}%</p><p className="text-sm font-bold text-ink">Best score</p></div>
            </div>
            <p className="mt-4 text-sm font-semibold text-muted">Attempt #{screen.attemptNumber} saved. Retakes never overwrite old tries.</p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {nextTopic ? (
                <button type="button" onClick={() => goTopic(screen.subjectId, nextTopic.id)} className="inline-flex min-h-14 items-center rounded-full bg-brand px-8 font-display text-lg font-extrabold text-white shadow-raised hover:-translate-y-0.5">Next topic</button>
              ) : null}
              <button type="button" onClick={() => setScreen({ kind: "test", subjectId: screen.subjectId, topicId: screen.topicId })} className="inline-flex min-h-14 items-center rounded-full bg-accent px-8 font-display text-lg font-extrabold text-on-accent shadow-raised hover:-translate-y-0.5">Try test again</button>
              <button type="button" onClick={() => setScreen({ kind: "lesson", subjectId: screen.subjectId, topicId: screen.topicId })} className="inline-flex min-h-14 items-center rounded-full border-2 border-brand/30 bg-brand-soft px-8 font-display text-lg font-extrabold text-brand-strong shadow-card hover:-translate-y-0.5">Revise lesson</button>
              <button type="button" onClick={() => goTopic(screen.subjectId, screen.topicId)} className="inline-flex min-h-14 items-center rounded-full border border-border bg-surface px-8 font-display text-lg font-extrabold text-ink shadow-card hover:-translate-y-0.5">Back to topic</button>
            </div>
          </section>
        </main>
      </AppFrame>
    );
  }

  if (screen.kind === "dashboard") {
    const overall = getOverallSummary(state, activeStudent.id);
    const weak = getWeakTopics(state, activeStudent.id);
    const achievements = getUnlockedAchievements(state, activeStudent.id);
    return (
      <AppFrame tone="default">
        {nav("My Progress", activeStudent.name, goHome)}
        <main className="flex flex-col gap-6">
          <section className="rounded-[2rem] border border-border bg-surface px-6 py-7 shadow-raised">
            <h1 className="font-display text-4xl font-extrabold text-ink">My Progress</h1>
            <p className="mt-2 text-base font-semibold text-ink-soft">Look how much you have learned, {activeStudent.name}!</p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard label="Stars" value={String(overall.stars)} tone="accent" />
              <StatCard label="Lessons done" value={`${overall.lessonsCompleted}/${overall.totalTopics}`} tone="brand" />
              <StatCard label="Tests tried" value={String(overall.testsAttempted)} tone="brand" />
              <StatCard label="Mastered topics" value={String(overall.mastered)} tone="success" />
            </div>
          </section>

          <section className="rounded-[2rem] border border-border bg-surface px-6 py-6 shadow-card">
            <h2 className="font-display text-2xl font-extrabold text-ink">Subjects</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {overall.perSubject.map((s) => {
                const sub = getSubject(s.subjectId);
                return (
                  <button key={s.subjectId} type="button" onClick={() => goSubject(s.subjectId)} className="flex items-center gap-4 rounded-[1.5rem] border border-border bg-surface-muted/50 p-4 text-left hover:border-brand/40">
                    <SubjectMascot subject={sub.mascot} mood="happy" className="h-20 w-20 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-xl font-extrabold text-ink">{sub.title}</p>
                      <p className="text-sm font-semibold text-muted">{s.lessonsCompleted}/{s.totalTopics} lessons • {s.testsAttempted} tests • {s.mastered} mastered</p>
                      <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-surface"><div className={`h-full rounded-full ${sub.color === "brand" ? "bg-brand" : "bg-accent"}`} style={{ width: `${s.completionPercent}%` }} /></div>
                    </div>
                    <span className="font-display text-2xl font-extrabold text-brand">{s.stars}★</span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-[2rem] border border-border bg-surface px-6 py-6 shadow-card">
              <h2 className="font-display text-2xl font-extrabold text-ink">Topics to practise</h2>
              {weak.length === 0 ? <p className="mt-3 text-sm font-semibold text-muted">No weak topics right now. Keep learning!</p> : (
                <ul className="mt-3 space-y-2">
                  {weak.map((w) => (
                    <li key={`${w.subjectId}-${w.topicId}`}>
                      <button type="button" onClick={() => goTopic(w.subjectId, w.topicId)} className="flex w-full items-center justify-between rounded-2xl bg-warning-soft px-4 py-3 text-left">
                        <span className="font-display text-sm font-extrabold text-ink">{getSubject(w.subjectId).title}: {w.title}</span>
                        <span className="text-sm font-bold text-warning">Best {w.bestScore}%</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="rounded-[2rem] border border-border bg-surface px-6 py-6 shadow-card">
              <h2 className="font-display text-2xl font-extrabold text-ink">My badges</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {achievements.map((a) => (
                  <span key={a.id} className={`rounded-full px-4 py-2 font-display text-sm font-extrabold ${a.unlocked ? "bg-accent-soft text-accent-strong" : "bg-surface-muted text-muted opacity-60"}`}>
                    {a.unlocked ? "🏅 " : "🔒 "}{a.label}
                  </span>
                ))}
              </div>
            </div>
          </section>
        </main>
      </AppFrame>
    );
  }

  // parent / teacher view
  if (screen.kind === "parent") {
    const overall = getOverallSummary(state, activeStudent.id);
    const weak = getWeakTopics(state, activeStudent.id);
    return (
      <AppFrame tone="default">
        {nav("Parent / Teacher", "Progress details", goHome)}
        <main className="flex flex-col gap-6">
          <section className="rounded-[2rem] border border-border bg-surface px-6 py-6 shadow-raised">
            <h1 className="font-display text-3xl font-extrabold text-ink">Parent / Teacher View</h1>
            <p className="mt-2 text-sm font-semibold text-muted">Progress is saved only on this device (local browser storage). No account or server is used in this prototype.</p>

            <div className="mt-5 flex flex-wrap items-end gap-3">
              <label className="flex flex-col gap-1">
                <span className="text-sm font-bold text-ink">Active learner</span>
                <select value={state.activeStudentId} onChange={(e) => switchStudent(e.target.value)} className="min-h-12 rounded-2xl border border-border bg-surface px-4 font-display font-bold text-ink">
                  {state.students.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-sm font-bold text-ink">Add learner</span>
                <div className="flex gap-2">
                  <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Child name" className="min-h-12 rounded-2xl border border-border bg-surface px-4 font-semibold text-ink" />
                  <button type="button" onClick={() => { if (newName.trim()) { addStudent(newName.trim()); setNewName(""); } }} className="min-h-12 rounded-2xl bg-brand px-4 font-display font-bold text-white">Add</button>
                </div>
              </label>
              <button type="button" onClick={() => { if (confirm("Clear all local progress on this device?")) clearAll(); }} className="min-h-12 rounded-2xl border border-danger/30 bg-danger-soft px-4 font-display text-sm font-bold text-danger">Reset local data</button>
            </div>
          </section>

          <section className="rounded-[2rem] border border-border bg-surface px-6 py-6 shadow-card">
            <h2 className="font-display text-2xl font-extrabold text-ink">Summary — {activeStudent.name}</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-4">
              <StatCard label="Lessons done" value={`${overall.lessonsCompleted}/${overall.totalTopics}`} tone="brand" />
              <StatCard label="Tests attempted" value={String(overall.testsAttempted)} tone="accent" />
              <StatCard label="Mastered" value={String(overall.mastered)} tone="success" />
              <StatCard label="Stars" value={String(overall.stars)} tone="accent" />
            </div>
          </section>

          {SUBJECTS.map((subject) => {
            const sum = getSubjectProgressSummary(state, activeStudent.id, subject.id);
            return (
              <section key={subject.id} className="rounded-[2rem] border border-border bg-surface px-6 py-6 shadow-card">
                <div className="flex items-center gap-3">
                  <SubjectMascot subject={subject.mascot} mood="idle" className="h-14 w-14" />
                  <div>
                    <h2 className="font-display text-2xl font-extrabold text-ink">{subject.title}</h2>
                    <p className="text-sm font-semibold text-muted">{sum.lessonsCompleted}/{sum.totalTopics} lessons • {sum.testsAttempted} tests attempted • {sum.mastered} mastered</p>
                  </div>
                </div>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-border text-xs font-extrabold tracking-wide text-muted uppercase">
                        <th className="px-3 py-2">Topic</th>
                        <th className="px-3 py-2">Lesson</th>
                        <th className="px-3 py-2">Test</th>
                        <th className="px-3 py-2">Attempts</th>
                        <th className="px-3 py-2">Best</th>
                        <th className="px-3 py-2">Latest</th>
                        <th className="px-3 py-2">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {subject.topics.map((topic) => {
                        const p = state.topicProgress.find((x) => x.studentId === activeStudent.id && x.subjectId === subject.id && x.topicId === topic.id);
                        const status = getTopicStatus(state, activeStudent.id, subject.id, topic.id);
                        return (
                          <tr key={topic.id} className="border-b border-border/60 font-semibold text-ink">
                            <td className="px-3 py-2 font-display font-extrabold">{topic.title}</td>
                            <td className="px-3 py-2">{p?.lessonCompleted ? "✅ Done" : "—"}</td>
                            <td className="px-3 py-2">{p?.testUnlocked ? "Unlocked" : "Locked"}</td>
                            <td className="px-3 py-2">{p?.attemptsCount ?? 0}</td>
                            <td className="px-3 py-2">{p?.bestScore != null ? `${p.bestScore}%` : "—"}</td>
                            <td className="px-3 py-2">{p?.latestScore != null ? `${p.latestScore}%` : "—"}</td>
                            <td className="px-3 py-2"><StatusPill status={status} /></td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>
            );
          })}

          <section className="rounded-[2rem] border border-border bg-surface px-6 py-6 shadow-card">
            <h2 className="font-display text-2xl font-extrabold text-ink">Needs revision / weak topics</h2>
            {weak.length === 0 ? <p className="mt-3 text-sm font-semibold text-muted">No weak topics detected (best score below 60%).</p> : (
              <ul className="mt-3 space-y-2">
                {weak.map((w) => (
                  <li key={`${w.subjectId}-${w.topicId}`} className="flex items-center justify-between rounded-2xl bg-warning-soft px-4 py-3">
                    <span className="font-display text-sm font-extrabold text-ink">{getSubject(w.subjectId).title} — {w.title}</span>
                    <span className="text-sm font-bold text-warning">Best {w.bestScore}% ({w.attempts} attempts)</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </main>
      </AppFrame>
    );
  }

  return null;
}

function StatCard({ label, value, tone }: { label: string; value: string; tone: "accent" | "brand" | "success" }) {
  const styles = tone === "accent" ? "bg-accent-soft text-accent-strong" : tone === "brand" ? "bg-brand-soft text-brand-strong" : "bg-success-soft text-success";
  return (
    <div className={`rounded-2xl px-5 py-4 ${styles}`}>
      <p className="font-display text-3xl font-extrabold">{value}</p>
      <p className="text-sm font-bold text-ink">{label}</p>
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  const map: Record<string, string> = {
    not_started: "bg-surface-muted text-muted",
    learning: "bg-brand-soft text-brand-strong",
    lesson_completed: "bg-success-soft text-success",
    test_unlocked: "bg-accent-soft text-accent-strong",
    test_attempted: "bg-brand-soft text-brand-strong",
    mastered: "bg-success-soft text-success",
  };
  const label: Record<string, string> = {
    not_started: "Not started",
    learning: "Learning",
    lesson_completed: "Lesson done",
    test_unlocked: "Test ready",
    test_attempted: "Test tried",
    mastered: "Mastered",
  };
  return <span className={`rounded-full px-2.5 py-1 text-xs font-extrabold ${map[status] ?? "bg-surface-muted text-muted"}`}>{label[status] ?? status}</span>;
}

function LessonRunner({
  studentName,
  subjectId,
  topicId,
  activities,
  mode,
  onFinish,
}: {
  studentName: string;
  subjectId: SubjectId;
  topicId: string;
  activities: readonly import("@/types/game").LearningActivity[];
  mode: "lesson" | "test";
  onFinish: (result?: { correct: number; total: number; xp: number; totalXp: number }) => void;
}) {
  const { topic } = getTopic(subjectId, topicId);
  const doneRef = useRef(false);
  const finishTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (finishTimer.current !== null) clearTimeout(finishTimer.current); }, []);

  const handleFinish = (result: { xp: number; totalXp: number; starsEarned: readonly boolean[]; completedIds: readonly string[] }) => {
    if (doneRef.current) return;
    doneRef.current = true;
    const correct = result.starsEarned.filter(Boolean).length;
    const total = activities.length;
    // Give the child a moment to see the celebration screen, then move on.
    const delay = mode === "lesson" ? 1400 : 900;
    finishTimer.current = setTimeout(() => onFinish({ correct, total, xp: result.xp, totalXp: result.totalXp }), delay);
  };

  if (activities.length === 0) {
    return <div className="rounded-[2rem] border border-border bg-surface p-8 text-center"><p className="font-display text-xl font-extrabold text-ink">No activities here yet.</p><button type="button" onClick={() => onFinish({ correct: 0, total: 0, xp: 0, totalXp: 0 })} className="mt-4 rounded-full bg-brand px-6 py-3 font-display font-bold text-white">Back</button></div>;
  }

  if (subjectId === "math") {
    return (
      <MathAdventure
        studentName={studentName}
        activities={activities}
        autoStart
        heading={`${topic.title} — ${mode === "lesson" ? "Lesson" : "Topic Test"}`}
        completionTitle={mode === "lesson" ? "Lesson complete!" : "Test complete!"}
        completionBody={mode === "lesson" ? `You finished the ${topic.title} lesson. The topic test is now ready!` : `You finished the ${topic.title} test. Let's see your score.`}
        onFinish={handleFinish}
      />
    );
  }

  const strings: ChoiceAdventureStrings = subjectId === "english" ? ENGLISH_STRINGS : subjectId === "evs" ? EVS_STRINGS : HINDI_STRINGS;
  const topics = subjectId === "english" ? ENGLISH_TOPICS : subjectId === "evs" ? EVS_TOPICS : HINDI_TOPICS;
  return (
    <ChoiceAdventure
      studentName={studentName}
      activities={activities}
      topics={topics}
      strings={{ ...strings, completionTitle: mode === "lesson" ? "Lesson complete!" : "Test complete!", completionBody: mode === "lesson" ? `You finished the ${topic.title} lesson. The topic test is now ready!` : `You finished the ${topic.title} test. Let's see your score.` }}
      subject={subjectId}
      speechLang={subjectId === "hindi" ? "hi-IN" : "en-IN"}
      ttsLang={subjectId === "hindi" ? "hi-IN" : "en-IN"}
      autoStart
      heading={`${topic.title} — ${mode === "lesson" ? "Lesson" : "Topic Test"}`}
      onFinish={handleFinish}
    />
  );
}
