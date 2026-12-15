/**
 * Centralized English UI copy for the Math Adventure.
 *
 * The scaffold ships the `next-intl` dependency but has no wired routing /
 * request config, so this prototype keeps copy in one typed module. Moving
 * to next-intl messages (en / hi / mr) later only changes where these
 * strings come from — components already consume them as plain values.
 * Hindi/Marathi speech recognition is NOT implemented; see
 * `SPEECH_LANG` in `@/config`.
 */

export const MATH_STRINGS = {
  welcomeTitle: "Math Adventure",
  welcomeSubtitle: "Class 1 • Little Explorers",
  welcomeLine: "Hey explorer! Ready for a little math adventure?",
  welcomeBody:
    "Join GyaniChacha on a gentle journey through the garden. Count, explore numbers, and discover how groups make bigger numbers — by speaking or tapping!",
  startButton: "Start Adventure",
  howToTitle: "How to play",
  howToSpeak: "Tap the microphone and say your answer out loud.",
  howToTap: "Or tap a number button — both ways work!",
  howToEarn: "Win a star and earn XP at each stop. No timers, no losing points.",
  tapPrompt: "Say it or tap it!",
  tapToTalk: "Tap to talk",
  listening: "I'm listening…",
  listeningHint: "Say your number now",
  stopListening: "Stop listening",
  youSaid: "You said:",
  voiceUnsupported:
    "Voice talking isn't available in this browser yet. No problem — tap a number to answer!",
  voiceChecking: "Checking your microphone…",
  voicePermission:
    "Oops! I can't use the microphone. Ask a grown-up to allow it — or tap a number instead.",
  voiceNoSpeech:
    "I didn't hear you that time. Tap the microphone and try again!",
  voiceCancelled: "No worries — whenever you're ready, try again.",
  voiceNetwork:
    "Voice service couldn't be reached. Try Google Chrome or Edge with internet on — or tap a number.",
  voiceDevice:
    "I can't find a working microphone. Check your mic/headset, then try again — or tap a number.",
  voiceUnknown:
    "Hmm, that didn't work. Tap the microphone to try once more, or tap a number.",
  voiceErrorCode: (code: string) => `(browser error: ${code})`,
  listenToQuestion: "Listen to question",
  speakingQuestion: "Speaking…",
  chooseAnswer: "Choose your answer",
  xpLabel: "XP",
  starsLabel: "Stars",
  soundOn: "Sound on",
  soundOff: "Sound off",
  restartButton: "Play again",
  restartAriaLabel: "Restart the adventure",
  continueButton: "Continue",
  finishButton: "See my stars",
  progressLabel: (current: number, total: number) =>
    `Stop ${current} of ${total}`,
  answerAriaLabel: (value: string) => `Answer ${value}`,
  heardCorrect: "Beautiful!",
  heardTryAgain: "Good try!",
  completionTitle: "You did it, explorer!",
  completionBody:
    "You counted, explored, and multiplied like a true champion. GyaniChacha is so proud of you!",
  completionStars: "Stars you earned",
  completionXp: "Total XP",
  backHomeNote: "GyaniChacha — Har Class Ka Smart Learning Partner",
  countHintTap: "Tap each one to count along!",
  groupsHintTap: "Tap the apples to count them all!",
} as const;

export type MathStrings = typeof MATH_STRINGS;
