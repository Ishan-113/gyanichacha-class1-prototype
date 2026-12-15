import type { LearningPhase } from "@/types/game";

/**
 * Class 1 Mathematics topic sections (original supplementary structure
 * for this prototype — no NCERT/CBSE alignment is claimed). Stops are
 * grouped by topic and ordered TEACH → EXPLORE/PRACTICE → ASSESS so a
 * concept is taught and explored before it is ever assessed.
 */
export interface MathTopic {
  readonly id: string;
  readonly title: string;
  /** One-line concept recap spoken in spirit at topic completion. */
  readonly concept: string;
}

export const MATH_TOPICS: readonly MathTopic[] = [
  {
    id: "counting",
    title: "Counting and Quantities",
    concept: "Touch, say a number for each object — the last number tells how many.",
  },
  {
    id: "number-order",
    title: "Number Recognition and Sequence",
    concept: "Numbers stand in order; each number knows its before and after.",
  },
  {
    id: "comparing",
    title: "Comparing Numbers",
    concept: "Count both groups — bigger number is more, smaller is fewer, equal is same.",
  },
  {
    id: "shapes",
    title: "Shapes and Patterns",
    concept: "Shapes can be found by looking: round, boxy, pointy and long.",
  },
  {
    id: "addition",
    title: "Introduction to Addition",
    concept: "Joining groups together makes a bigger number.",
  },
  {
    id: "subtraction",
    title: "Introduction to Subtraction",
    concept: "Taking objects away leaves a smaller number.",
  },
  {
    id: "revision",
    title: "Revision and Mixed Assessment",
    concept: "Everything together — count, order, compare, shapes, add and take away.",
  },
] as const;

export function mathTopicById(topicId: string | undefined): MathTopic | undefined {
  return MATH_TOPICS.find((topic) => topic.id === topicId);
}

/** Child-facing labels for each teaching-cycle phase. */
export const LEARNING_PHASE_LABELS: Readonly<Record<LearningPhase, string>> = {
  teach: "Let's learn together",
  explore: "Explore with Chacha",
  practice: "Your turn to practise",
  assess: "Friendly check",
  revision: "Revision treasure hunt",
};
