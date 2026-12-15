/**
 * Centralized English UI copy for the English Adventure (prototype
 * scope: English only — Hindi/Marathi are planned, not implemented).
 */
export const ENGLISH_STRINGS = {
  welcomeTitle: "English Adventure",
  welcomeSubtitle: "Class 1 • Word Explorers",
  welcomeLine: "Hello, explorer! I am GyaniChacha. Shall we play with sounds, letters and little words?",
  welcomeBody:
    "Listen like a detective, meet the alphabet, build tiny words and hear a story — by tapping pictures and letters, or by speaking!",
  topicsHeading: "In this adventure you will:",
  startButton: "Start English Adventure",
  howToTap: "Tap pictures and letters to play and answer.",
  howToListen: "Tap Listen to hear Chacha say it aloud.",
  howToSafe: "No timers and no losing points. Mistakes help us learn together!",
  completionTitle: "You did it, reader!",
  completionBody:
    "You listened, matched letters, built words and heard a story. GyaniChacha is so proud of you!",
  changeSubject: "Change subject",
  tapPicturePrompt: "Tap a picture to answer",
  tapLetterPrompt: "Tap a letter to answer",
  tapToTalk: "Tap to talk",
} as const;

export type EnglishStrings = typeof ENGLISH_STRINGS;
