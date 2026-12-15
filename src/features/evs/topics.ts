/**
 * Class 1 EVS topic sections (original supplementary structure for this
 * prototype — no NCERT/CBSE alignment is claimed). Every topic teaches
 * before it assesses, mirroring Mathematics and English.
 */
export interface EvsTopic {
  readonly id: string;
  readonly title: string;
  readonly concept: string;
}

export const EVS_TOPICS: readonly EvsTopic[] = [
  {
    id: "body-senses",
    title: "My Body and Five Senses",
    concept: "Eyes see, ears hear, nose smells, tongue tastes, hands touch.",
  },
  {
    id: "family-home",
    title: "My Family and Home",
    concept: "Every room has a job, and we keep our home clean together.",
  },
  {
    id: "plants",
    title: "Plants Around Us",
    concept: "Seeds grow with water and sunlight into plants that help us.",
  },
  {
    id: "animals",
    title: "Animals Around Us",
    concept: "Every animal lives somewhere and finds its own food.",
  },
  {
    id: "weather",
    title: "Weather and Seasons",
    concept: "We dress and play according to the weather we see.",
  },
  {
    id: "food-health",
    title: "Food, Health and Cleanliness",
    concept: "Colourful foods and clean hands keep our bodies strong.",
  },
  {
    id: "helpers",
    title: "People Who Help Us",
    concept: "Doctors, teachers, farmers and firefighters help our community.",
  },
  {
    id: "neighbourhood",
    title: "My Neighbourhood and Safety",
    concept: "We know our places, cross roads safely and ask trusted adults.",
  },
  {
    id: "environment",
    title: "Our Environment",
    concept: "We care for water, plants, animals and keep places clean.",
  },
] as const;

export function evsTopicById(topicId: string | undefined): EvsTopic | undefined {
  return EVS_TOPICS.find((topic) => topic.id === topicId);
}
