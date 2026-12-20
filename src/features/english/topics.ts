/**
 * Class 1 English topic sections (original supplementary structure for
 * this prototype — no NCERT/CBSE alignment is claimed). Every topic
 * teaches before it assesses, mirroring the Mathematics cycle.
 */
export interface EnglishTopic {
  readonly id: string;
  readonly title: string;
  readonly concept: string;
}

export const ENGLISH_TOPICS: readonly EnglishTopic[] = [
  {
    id: "listening-sounds",
    title: "Listening and Sound Discovery",
    concept: "Our ears tell us about the world — every sound comes from something.",
  },
  {
    id: "alphabet",
    title: "Meet the Alphabet",
    concept: "Letters have capital and small forms; partners match.",
  },
  {
    id: "phonics",
    title: "Letter Sounds and Phonics",
    concept: "Listen to the first sound in a word and match it to a letter.",
  },
  {
    id: "letters-around",
    title: "Letters Around Us",
    concept: "Letters we see around us begin the words for things we know.",
  },
  {
    id: "everyday-words",
    title: "My Everyday Words",
    concept: "Pictures and spoken words go together.",
  },
  {
    id: "build-words",
    title: "Build Simple Words",
    concept: "Letters in order build a word.",
  },
  {
    id: "sentences",
    title: "My First Sentences",
    concept: "Words stand in order to make a sentence mean something.",
  },
  {
    id: "story-time",
    title: "Story Time and Listening Comprehension",
    concept: "Stories have characters; listening tells us what happened.",
  },
  {
    id: "english-revision",
    title: "English Adventure Revision",
    concept: "Sounds, letters, words and sentences — together again.",
  },
] as const;

export function englishTopicById(topicId: string | undefined): EnglishTopic | undefined {
  return ENGLISH_TOPICS.find((topic) => topic.id === topicId);
}
