/**
 * Tiny optional sound effects via Web Audio. Sounds only ever play in
 * direct response to a child action (correct answer, tap) — never
 * autoplay — and can be muted from the adventure header.
 */

let sharedContext: AudioContext | null = null;

function getContext(): AudioContext | null {
  try {
    if (typeof window === "undefined") return null;
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctor) return null;
    sharedContext ??= new Ctor();
    if (sharedContext.state === "suspended") {
      void sharedContext.resume();
    }
    return sharedContext;
  } catch {
    return null;
  }
}

function tone(
  context: AudioContext,
  frequency: number,
  startAt: number,
  duration: number,
  type: OscillatorType = "sine",
  gainValue = 0.08,
) {
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.exponentialRampToValueAtTime(gainValue, startAt + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(startAt);
  oscillator.stop(startAt + duration + 0.05);
}

/** Cheerful three-note sparkle for a correct answer. */
export function playSuccessChime(muted: boolean) {
  if (muted) return;
  const context = getContext();
  if (!context) return;
  const now = context.currentTime;
  tone(context, 659.25, now, 0.18);
  tone(context, 830.61, now + 0.09, 0.18);
  tone(context, 987.77, now + 0.18, 0.28);
}

/** Soft pop for gentle, non-punitive feedback. */
export function playGentlePop(muted: boolean) {
  if (muted) return;
  const context = getContext();
  if (!context) return;
  tone(context, 440, context.currentTime, 0.14, "sine", 0.05);
}
