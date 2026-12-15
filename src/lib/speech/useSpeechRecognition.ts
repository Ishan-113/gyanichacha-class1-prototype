"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

/**
 * TypeScript-safe wrapper around the Web Speech API.
 *
 * - Supports `SpeechRecognition` and `webkitSpeechRecognition`.
 * - Language defaults to `en-IN` (Hindi/Marathi are future work, not claimed).
 * - A "session" starts with a real `getUserMedia` preflight, so mic
 *   permission/device problems are reported accurately instead of looking
 *   like generic speech failures. Recognition runs in continuous mode
 *   (through pauses); finalized phrases accumulate and are evaluated once
 *   after a short quiet window, so repetitions/self-corrections count (the
 *   normalizer takes the child's last number).
 * - Robustness: unexpected silence-ends auto-restart (budgeted), and a
 *   `network` service error retries once with `en-US` (covers installs
 *   missing the en-IN pack). A generation token makes every stale
 *   callback (late preflight, scheduled retry, old instance events) a no-op.
 * - No audio is recorded or uploaded by this code — the browser's own
 *   recognition service handles the transcript. Note that service needs
 *   internet + a supporting browser (Chrome/Edge); Chromium forks that
 *   block it (e.g. Brave) fail fast with a `network` error.
 */

export type SpeechErrorKind =
  | "permission"
  | "device"
  | "no-speech"
  | "cancelled"
  | "network"
  | "unknown";

type SpeechStatus = "idle" | "listening";

interface SpeechRecognitionAlternativeLike {
  readonly transcript: string;
}

interface SpeechRecognitionResultLike {
  readonly isFinal: boolean;
  readonly [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  readonly resultIndex: number;
  readonly results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  readonly error: string;
}

interface SpeechRecognitionLike extends EventTarget {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

const MAX_SILENCE_RESTARTS = 2;
const RETRY_DELAY_MS = 300;
/**
 * Quiet window before a captured answer is evaluated. Children pause,
 * repeat ("five… five!"), count aloud, and self-correct ("three… four!");
 * evaluating on the first finalized phrase locks in the wrong first try.
 * Speech activity (interim or final) restarts this window; the normalizer
 * then takes the child's last number.
 */
const QUIET_WINDOW_MS = 600;
/**
 * Hard cap from first detected speech to evaluation. Chrome may keep
 * re-emitting interim updates for a held single-word answer ("five");
 * without a cap the quiet window could be postponed indefinitely.
 */
const MAX_SPEECH_WAIT_MS = 4000;

function getRecognitionConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as Record<string, unknown>;
  const ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  return typeof ctor === "function"
    ? (ctor as SpeechRecognitionConstructor)
    : null;
}

function mapErrorKind(code: string): SpeechErrorKind {
  switch (code) {
    case "not-allowed":
    case "service-not-allowed":
    case "insecure-context":
      return "permission";
    case "audio-capture":
    case "not-readable":
      return "device";
    case "no-speech":
      return "no-speech";
    case "aborted":
      return "cancelled";
    case "network":
      return "network";
    default:
      return "unknown";
  }
}

function mapPreflightError(error: unknown): { kind: SpeechErrorKind; code: string } {
  if (error instanceof DOMException) {
    switch (error.name) {
      case "NotAllowedError":
      case "SecurityError":
        return { kind: "permission", code: "not-allowed" };
      case "NotFoundError":
      case "OverconstrainedRequestError":
        return { kind: "device", code: "audio-capture" };
      case "NotReadableError":
        return { kind: "device", code: "not-readable" };
      default:
        return { kind: "unknown", code: error.name.toLowerCase() };
    }
  }
  return { kind: "unknown", code: "preflight-failed" };
}

export interface UseSpeechRecognition {
  /** `null` while support is being detected (first paint / SSR-safe). */
  readonly isSupported: boolean | null;
  readonly status: SpeechStatus;
  readonly transcript: string;
  readonly interimTranscript: string;
  readonly errorKind: SpeechErrorKind | null;
  /** Raw browser error code (e.g. "network") for prototype diagnostics. */
  readonly lastErrorCode: string | null;
  readonly startListening: (onResult: (rawTranscript: string) => void) => void;
  readonly stopListening: () => void;
  readonly clearFeedback: () => void;
}

function subscribeNoop() {
  return () => {};
}

function getClientSupported(): boolean {
  return getRecognitionConstructor() !== null;
}

function getServerSupported(): boolean | null {
  return null;
}

export function useSpeechRecognition(lang = "en-IN"): UseSpeechRecognition {
  // Browser capability is an external system: read it via useSyncExternalStore
  // so SSR/hydration agree (server snapshot: null = "still checking").
  const isSupported = useSyncExternalStore(
    subscribeNoop,
    getClientSupported,
    getServerSupported,
  );
  const [status, setStatus] = useState<SpeechStatus>("idle");
  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [errorKind, setErrorKind] = useState<SpeechErrorKind | null>(null);
  const [lastErrorCode, setLastErrorCode] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const callbackRef = useRef<((raw: string) => void) | null>(null);
  /** True once the accumulated answer has been handed to the parent. */
  const evaluatedRef = useRef(false);
  /** Finalized phrases captured in this tap-session, in spoken order. */
  const finalSegmentsRef = useRef<readonly string[]>([]);
  /**
   * Latest interim (unfinalized) text, mirrored in a ref. Chrome often
   * holds a short answer ("three") in interim for a long time without
   * finalizing — a stable interim is still the child's answer, so the
   * quiet-window flush falls back to it. Without this, children must
   * repeat themselves to force finalization.
   */
  const interimRef = useRef("");
  /** Epoch ms of first speech in this tap-session (0 = none yet). */
  const firstSpeechAtRef = useRef(0);
  const intentionalStopRef = useRef(false);
  const errorShownRef = useRef(false);
  /** Synchronous guard: state alone races with rapid double-taps. */
  const activeRef = useRef(false);
  /** Generation token: bumped on start/stop/unmount to neuter stale async work. */
  const sessionRef = useRef(0);
  const silenceRestartsRef = useRef(0);
  const retriedLangRef = useRef(false);
  const retryPendingRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const quietTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  /** Clears both timers: retry/restart timer and quiet-evaluation timer. */
  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (quietTimerRef.current !== null) {
      clearTimeout(quietTimerRef.current);
      quietTimerRef.current = null;
    }
  }, []);

  const failSession = useCallback(
    (kind: SpeechErrorKind, code: string) => {
      errorShownRef.current = true;
      retryPendingRef.current = false;
      activeRef.current = false;
      setLastErrorCode(code);
      setErrorKind(kind);
      setStatus("idle");
    },
    [],
  );

  /** Hands the accumulated transcript to the parent exactly once. */
  const flushEvaluate = useCallback((token: number) => {
    if (token !== sessionRef.current || evaluatedRef.current) return;
    const fromSegments = finalSegmentsRef.current.join(" ").trim();
    const joined = fromSegments || interimRef.current.trim();
    if (!joined) return;
    evaluatedRef.current = true;
    interimRef.current = "";
    if (quietTimerRef.current !== null) {
      clearTimeout(quietTimerRef.current);
      quietTimerRef.current = null;
    }
    setInterimTranscript("");
    setTranscript(joined);
    const callback = callbackRef.current;
    callbackRef.current = null; // evaluate exactly once
    intentionalStopRef.current = true;
    activeRef.current = false;
    setStatus("idle");
    const recognition = recognitionRef.current;
    if (recognition) {
      try {
        recognition.stop();
      } catch {
        /* already ended */
      }
    }
    callback?.(joined);
  }, []);

  /**
   * (Re)starts the quiet window; genuine speech activity postpones
   * evaluation — but never beyond MAX_SPEECH_WAIT_MS from first speech,
   * so a held interim answer ("five") still submits in one take.
   */
  const scheduleQuietFlush = useCallback(
    (token: number) => {
      if (quietTimerRef.current !== null) {
        clearTimeout(quietTimerRef.current);
      }
      const now = Date.now();
      if (firstSpeechAtRef.current === 0) {
        firstSpeechAtRef.current = now;
      }
      const elapsed = now - firstSpeechAtRef.current;
      const delay = Math.max(
        150,
        Math.min(QUIET_WINDOW_MS, MAX_SPEECH_WAIT_MS - elapsed),
      );
      quietTimerRef.current = setTimeout(() => {
        quietTimerRef.current = null;
        flushEvaluate(token);
      }, delay);
    },
    [flushEvaluate],
  );

  // Relaunches (en-US retry / silence restart) go through this ref so the
  // recognizer callbacks never reference their own closure directly.
  const launchRef = useRef<((token: number, useLang: string) => void) | null>(
    null,
  );

  const launchRecognition = useCallback(
    (token: number, useLang: string) => {
      if (token !== sessionRef.current) return;
      const Ctor = getRecognitionConstructor();
      if (!Ctor) {
        activeRef.current = false;
        setStatus("idle");
        return;
      }

      const recognition = new Ctor();
      recognitionRef.current = recognition;
      recognition.lang = useLang;
      recognition.interimResults = true;
      recognition.continuous = true;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        if (token !== sessionRef.current) return;
        setStatus("listening");
      };

      // Highest result index already consumed as a final segment by THIS
      // recognition instance (results lists are cumulative in continuous mode).
      let consumedFinalIndex = -1;

      recognition.onresult = (event) => {
        if (token !== sessionRef.current || evaluatedRef.current) return;
        let interim = "";
        let appendedFinal = false;
        let speechActivity = false;
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const result = event.results[i];
          if (!result) continue;
          const alternative = result[0];
          if (!alternative) continue;
          if (result.isFinal) {
            if (i > consumedFinalIndex) {
              consumedFinalIndex = i;
              const text = alternative.transcript.trim();
              if (text) {
                speechActivity = true;
                // Keep every finalized phrase exactly as heard — no dedupe,
                // no collapsing. ("33" stays "33"; repeats stay visible.)
                finalSegmentsRef.current = [
                  ...finalSegmentsRef.current,
                  text,
                ];
                appendedFinal = true;
              }
            }
          } else {
            interim += alternative.transcript;
          }
        }
        const interimText = interim.trim();
        if (appendedFinal) {
          setTranscript(finalSegmentsRef.current.join(" "));
          setInterimTranscript("");
          interimRef.current = "";
        } else if (interimText) {
          setInterimTranscript(interimText);
          // Only CHANGED interim text counts as new speech activity.
          // Chrome re-emits identical interim updates for a held
          // single-word answer; resetting the quiet timer on each repeat
          // would postpone submission until the child speaks again
          // (and the repeat merges into "55"). Identical updates must
          // not restart the window.
          if (interimText !== interimRef.current) {
            interimRef.current = interimText;
            speechActivity = true;
          }
        }
        // Genuine speech activity (changed interim or fresh final) means
        // the child may still correct — postpone evaluation until quiet.
        if (speechActivity) {
          scheduleQuietFlush(token);
        }
      };

      recognition.onerror = (event) => {
        if (token !== sessionRef.current) return;
        const code = event.error;
        const kind = mapErrorKind(code);
        // Aborts caused by our own stop() are not errors to surface.
        if (kind === "cancelled" && intentionalStopRef.current) return;
        if (evaluatedRef.current) return;

        // Speech was already captured before the failure: count it.
        if (
          finalSegmentsRef.current.length > 0 ||
          interimRef.current.trim()
        ) {
          flushEvaluate(token);
          return;
        }

        // Service unreachable for en-IN (missing pack / blocked endpoint):
        // retry the same tap-session once with en-US before giving up.
        if (kind === "network" && !retriedLangRef.current && useLang !== "en-US") {
          retriedLangRef.current = true;
          retryPendingRef.current = true;
          setStatus("listening");
          timerRef.current = setTimeout(() => {
            timerRef.current = null;
            if (token !== sessionRef.current) return;
            retryPendingRef.current = false;
            launchRef.current?.(token, "en-US");
          }, RETRY_DELAY_MS);
          return;
        }

        failSession(kind, code);
      };

      recognition.onend = () => {
        if (token !== sessionRef.current) return;
        if (recognitionRef.current === recognition) {
          recognitionRef.current = null;
        }

        if (evaluatedRef.current || intentionalStopRef.current) {
          activeRef.current = false;
          interimRef.current = "";
          setInterimTranscript("");
          setStatus("idle");
          callbackRef.current = null;
          return;
        }
        // A retry (en-US relaunch) is scheduled/in flight — let it own the UI.
        // Keep any interim candidate in the ref; clear only its display.
        if (retryPendingRef.current) {
          setInterimTranscript("");
          return;
        }
        // Session ended on its own (silence timeout) but speech was
        // captured (final segment or stable interim): evaluate it instead
        // of discarding the child's answer.
        if (
          finalSegmentsRef.current.length > 0 ||
          interimRef.current.trim()
        ) {
          flushEvaluate(token);
          return;
        }
        setInterimTranscript("");
        if (errorShownRef.current) {
          activeRef.current = false;
          interimRef.current = "";
          setStatus("idle");
          return;
        }

        // Unexpected end with no speech and no error (browser silence
        // timeout): relaunch a bounded number of times within this tap.
        if (silenceRestartsRef.current < MAX_SILENCE_RESTARTS) {
          silenceRestartsRef.current += 1;
          setStatus("listening");
          timerRef.current = setTimeout(() => {
            timerRef.current = null;
            if (token !== sessionRef.current) return;
            launchRef.current?.(token, useLang);
          }, RETRY_DELAY_MS);
          return;
        }

        failSession("no-speech", "no-speech");
      };

      setStatus("listening");
      try {
        recognition.start();
      } catch {
        // InvalidStateError when start() races a previous session.
        failSession("unknown", "start-failed");
      }
    },
    [failSession, flushEvaluate, scheduleQuietFlush],
  );

  useEffect(() => {
    launchRef.current = launchRecognition;
  }, [launchRecognition]);

  const stopListening = useCallback(() => {
    // Explicit stop with speech already captured counts as "that's my
    // answer": hand the accumulated transcript to the parent once.
    const pending = !evaluatedRef.current
      ? (finalSegmentsRef.current.join(" ") || interimRef.current).trim()
      : "";
    const pendingCallback = pending ? callbackRef.current : null;
    if (pending) evaluatedRef.current = true;

    sessionRef.current += 1; // invalidate preflight + pending retries
    clearTimer();
    retryPendingRef.current = false;
    intentionalStopRef.current = true;
    activeRef.current = false;
    const recognition = recognitionRef.current;
    if (recognition) {
      try {
        recognition.stop();
      } catch {
        try {
          recognition.abort();
        } catch {
          /* already ended — nothing to clean up */
        }
      }
    }
    recognitionRef.current = null;
    callbackRef.current = null;
    setStatus("idle");
    if (pending) pendingCallback?.(pending);
  }, [clearTimer]);

  // Stop cleanly when the component unmounts / navigates away.
  useEffect(() => {
    return () => {
      sessionRef.current += 1;
      clearTimer();
      intentionalStopRef.current = true;
      const recognition = recognitionRef.current;
      if (recognition) {
        try {
          recognition.abort();
        } catch {
          /* ignore */
        }
      }
      recognitionRef.current = null;
      callbackRef.current = null;
    };
  }, [clearTimer]);

  const startListening = useCallback(
    (onResult: (rawTranscript: string) => void) => {
      if (activeRef.current) return; // ignore repeated taps (sync guard)

      const token = sessionRef.current + 1;
      sessionRef.current = token;
      activeRef.current = true;
      intentionalStopRef.current = false;
      evaluatedRef.current = false;
      finalSegmentsRef.current = [];
      clearTimer();
      errorShownRef.current = false;
      silenceRestartsRef.current = 0;
      retriedLangRef.current = false;
      retryPendingRef.current = false;
      callbackRef.current = onResult;

      setErrorKind(null);
      setLastErrorCode(null);
      setTranscript("");
      setInterimTranscript("");
      interimRef.current = "";
      firstSpeechAtRef.current = 0;
      setStatus("listening");

      void (async () => {
        // Preflight: verify a usable mic + permission BEFORE starting the
        // speech service, so failures get an accurate message. The tracks
        // are stopped immediately — recognition itself opens the mic.
        try {
          if (
            typeof window === "undefined" ||
            !window.isSecureContext ||
            !navigator.mediaDevices?.getUserMedia
          ) {
            failSession("permission", "insecure-context");
            return;
          }
          const stream = await navigator.mediaDevices.getUserMedia({
            audio: true,
          });
          stream.getTracks().forEach((track) => track.stop());
        } catch (preflightError) {
          if (token !== sessionRef.current) return; // user stopped meanwhile
          const mapped = mapPreflightError(preflightError);
          failSession(mapped.kind, mapped.code);
          return;
        }
        if (token !== sessionRef.current) return; // stopped during prompt
        launchRecognition(token, lang);
      })();
    },
    [failSession, lang, launchRecognition, clearTimer],
  );

  const clearFeedback = useCallback(() => {
    setErrorKind(null);
    setLastErrorCode(null);
    setTranscript("");
    setInterimTranscript("");
  }, []);

  return {
    isSupported,
    status,
    transcript,
    interimTranscript,
    errorKind,
    lastErrorCode,
    startListening,
    stopListening,
    clearFeedback,
  };
}
