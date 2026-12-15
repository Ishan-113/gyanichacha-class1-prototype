/** Centralized copy for the EVS Adventure (prototype scope). */
export const EVS_STRINGS = {
  welcomeTitle: "EVS Adventure",
  welcomeSubtitle: "Class 1 • World Explorers",
  welcomeLine: "Hello, explorer! I am GyaniChacha. Shall we explore our body, home, plants, animals and the world around us?",
  welcomeBody:
    "Use your senses, grow a plant, visit animal homes, sort waste and keep places clean — by tapping, matching and exploring!",
  topicsHeading: "In this adventure you will:",
  startButton: "Start EVS Adventure",
  howToTap: "Tap pictures to explore, match, sort and build.",
  howToListen: "Tap Listen to hear Chacha explain each step.",
  howToSafe: "No timers and no losing points. Exploring and mistakes are part of learning!",
  completionTitle: "You did it, explorer!",
  completionBody:
    "You used your senses, visited homes and animals, kept places clean and stayed safe. GyaniChacha is so proud of you!",
  tapPicturePrompt: "Tap a picture to answer",
  tapLetterPrompt: "Tap a picture to answer",
} as const;

export type EvsStrings = typeof EVS_STRINGS;
