/**
 * Shared game types. Kept character- and subject-agnostic so new subjects
 * (English, EVS, …) and new mascots can reuse the same adventure shell.
 */

/** Visual/emotional states every companion character should support. */
export type CharacterMood =
  | "idle"
  | "happy"
  | "thinking"
  | "encouraging"
  | "celebrating";

export type AdventureStage = "welcome" | "playing" | "complete";

/** How the child answered. Voice and tap share exactly one evaluation path. */
export type AnswerSource = "voice" | "tap";

export interface FeedbackState {
  readonly kind: "correct" | "incorrect";
  readonly message: string;
  readonly hint?: string;
  readonly heardText?: string;
  readonly source: AnswerSource;
}

export interface ActivityVisualCount {
  readonly type: "count";
  readonly objectKind: "apple" | "star";
  readonly objectLabel: string;
  readonly count: number;
}

export interface ActivityVisualSequence {
  readonly type: "sequence";
  /** `null` marks the missing number the child must find. */
  readonly sequence: readonly (number | null)[];
}

export interface ActivityVisualGroups {
  readonly type: "groups";
  readonly objectKind: "apple" | "star";
  readonly objectLabel: string;
  readonly groups: number;
  readonly perGroup: number;
}

/** Which quantity a comparison lesson asks for. */
export type ComparisonMode = "more" | "fewer" | "same";

export interface ActivityVisualCompare {
  readonly type: "compare";
  readonly mode: ComparisonMode;
  readonly objectKind: "apple" | "star";
  readonly objectLabel: string;
  readonly leftCount: number;
  readonly rightCount: number;
  readonly leftLabel: string;
  readonly rightLabel: string;
}

export type ShapeKind = "circle" | "square" | "triangle" | "rectangle";

export interface ActivityVisualShapes {
  readonly type: "shapes";
  readonly shapes: readonly ShapeKind[];
  /** Shape kinds the child must find and count (identified by looking). */
  readonly targets: readonly ShapeKind[];
}

export interface ActivityVisualPattern {
  readonly type: "pattern";
  /**
   * Repeating shape units shown in order. The child chooses which shape
   * comes next, so the pattern continues without a blank in the middle.
   */
  readonly sequence: readonly ShapeKind[];
  /** Distinct answer tiles shown below the pattern. */
  readonly choices: readonly ShapeKind[];
}

export interface ActivityVisualJoin {
  readonly type: "join";
  readonly objectKind: "apple" | "star";
  readonly objectLabel: string;
  readonly firstCount: number;
  readonly secondCount: number;
  readonly firstLabel: string;
  readonly secondLabel: string;
  readonly combinedLabel: string;
}

export interface ActivityVisualTakeAway {
  readonly type: "takeaway";
  readonly objectKind: "apple" | "star";
  readonly objectLabel: string;
  readonly startCount: number;
  readonly takeCount: number;
  readonly startLabel: string;
  readonly takenLabel: string;
  readonly remainingLabel: string;
}

export type PictureKind =
  | "sun"
  | "moon"
  | "cat"
  | "dog"
  | "bird"
  | "fish"
  | "tree"
  | "flower"
  | "house"
  | "book"
  | "ball"
  | "bus"
  | "cup"
  | "mango"
  | "apple"
  | "star"
  | "eye"
  | "ear"
  | "nose"
  | "tongue"
  | "hand"
  | "doctor"
  | "teacher"
  | "farmer"
  | "firefighter"
  | "drop"
  | "cloud"
  | "rain"
  | "wind"
  | "umbrella"
  | "banana"
  | "carrot"
  | "egg"
  | "seed"
  | "sprout"
  | "bin"
  | "road"
  | "school"
  | "shop";

export interface PictureItem {
  readonly id: string;
  readonly label: string;
  readonly kind: PictureKind;
  /** Optional discovery fact shown when tapped in a story scene. */
  readonly fact?: string;
}

export interface ActivityVisualPictureChoice {
  readonly type: "picture-choice";
  readonly items: readonly PictureItem[];
}

export interface ActivityVisualLetterChoice {
  readonly type: "letter-choice";
  readonly letters: readonly string[];
}

export interface ActivityVisualLetterMatch {
  readonly type: "letter-match";
  readonly pairs: readonly { readonly upper: string; readonly lower: string }[];
}

export interface ActivityVisualWordBuild {
  readonly type: "word-build";
  readonly tiles: readonly string[];
  readonly targetWord: string;
}

export interface ActivityVisualSentenceBuild {
  readonly type: "sentence-build";
  readonly words: readonly string[];
  readonly targetWords: readonly string[];
}

export interface ActivityVisualStoryScene {
  readonly type: "story-scene";
  readonly items: readonly PictureItem[];
}

export interface ActivityVisualPictureMatch {
  readonly type: "picture-match";
  readonly pairs: readonly {
    readonly left: PictureItem;
    readonly right: PictureItem;
  }[];
}

export interface SortingItem extends PictureItem {
  readonly binId: string;
}

export interface ActivityVisualSortingBins {
  readonly type: "sorting-bins";
  readonly bins: readonly {
    readonly id: string;
    readonly label: string;
    readonly kind: PictureKind;
  }[];
  readonly items: readonly SortingItem[];
}

export interface ActivityVisualSequenceSteps {
  readonly type: "sequence-steps";
  /** Steps in the correct order. */
  readonly steps: readonly PictureItem[];
  /** Tiles shown to the child (same items, shuffled order). */
  readonly tiles: readonly PictureItem[];
}

export interface ActivityVisualLetterForms {
  readonly type: "letter-forms";
  readonly base: string;
  readonly forms: readonly { readonly text: string; readonly label: string }[];
}

export interface ActivityVisualCollectSet {
  readonly type: "collect-set";
  readonly items: readonly PictureItem[];
  readonly requiredIds: readonly string[];
}

export interface ActivityVisualMemoryMatch {
  readonly type: "memory-match";
  /** Cards face-down; pairs share the same kind (and label). */
  readonly items: readonly PictureItem[];
}

export interface ActivityVisualFindScene {
  readonly type: "find-scene";
  readonly items: readonly PictureItem[];
  readonly targetIds: readonly string[];
}

export interface ExperimentItem extends PictureItem {
  /** Visible cause-and-effect result shown when this item is tried. */
  readonly result: string;
}

export interface ActivityVisualExperiment {
  readonly type: "experiment";
  readonly items: readonly ExperimentItem[];
  readonly correctId: string;
}

export interface ActivityVisualTenFrame {
  readonly type: "ten-frame";
  readonly target: number;
  readonly objectKind: "apple" | "star";
}

export type ActivityVisual =
  | ActivityVisualCount
  | ActivityVisualSequence
  | ActivityVisualGroups
  | ActivityVisualCompare
  | ActivityVisualShapes
  | ActivityVisualPattern
  | ActivityVisualJoin
  | ActivityVisualTakeAway
  | ActivityVisualPictureChoice
  | ActivityVisualLetterChoice
  | ActivityVisualLetterMatch
  | ActivityVisualWordBuild
  | ActivityVisualSentenceBuild
  | ActivityVisualStoryScene
  | ActivityVisualPictureMatch
  | ActivityVisualSortingBins
  | ActivityVisualSequenceSteps
  | ActivityVisualCollectSet
  | ActivityVisualLetterForms
  | ActivityVisualMemoryMatch
  | ActivityVisualFindScene
  | ActivityVisualExperiment
  | ActivityVisualTenFrame;

/**
 * One playable learning activity. Definitions are data-only: rendering,
 * speech handling and scoring live outside this file so subjects stay
 * pluggable.
 */
/**
 * Where a stop sits in the TEACH → DEMONSTRATE → EXPLORE → GUIDED
 * PRACTICE → ASSESS → REWARD cycle. Optional for legacy data; the
 * shell treats a missing phase as guided practice.
 */
export type LearningPhase = "teach" | "explore" | "practice" | "assess" | "revision";

export interface LearningActivity {
  readonly id: string;
  readonly subject: string;
  /** Topic section id (see topics metadata for the subject). */
  readonly topicId?: string;
  /** Teaching-cycle phase. Teach/explore stops are not multiple-choice. */
  readonly phase?: LearningPhase;
  /**
   * Step-by-step teaching/exploration lines shown one at a time in the
   * speech bubble (story → why → worked demonstration). Teach/explore only.
   */
  readonly teachSteps?: readonly string[];
  /** First zero-based teaching line that invites interaction; defaults to the first line. */
  readonly interactionStartsAtStep?: number;
  readonly stopLabel: string;
  readonly title: string;
  readonly locationName: string;
  readonly introLine: string;
  readonly questionText: string;
  readonly questionSpoken: string;
  /**
   * Correct answer as text. Mathematics uses numeric strings ("4"),
   * judged with the number-word normalizer; other subjects use words
   * or letters, judged as normalised text (see answerEvaluation).
   */
  readonly correctAnswer: string;
  readonly options: readonly string[];
  readonly xpReward: number;
  readonly visual: ActivityVisual;
  readonly hintLine: string;
  readonly successLine: string;
  readonly nextLine: string;
}
