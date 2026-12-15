/**
 * Class 1 Hindi topic sections (original supplementary structure for
 * this prototype — no NCERT/CBSE alignment is claimed). Every topic
 * teaches before it assesses, mirroring the other subjects.
 */
export interface HindiTopic {
  readonly id: string;
  readonly title: string;
  readonly concept: string;
}

export const HINDI_TOPICS: readonly HindiTopic[] = [
  {
    id: "suno",
    title: "सुनो और पहचानो",
    concept: "कान कहते हैं — हर आवाज़ किसी न किसी की होती है।",
  },
  {
    id: "swar",
    title: "स्वर सीखें",
    concept: "अ, आ, इ, ई, उ, ऊ — स्वर भाषा की जान हैं।",
  },
  {
    id: "vyanjan",
    title: "व्यंजन सीखें",
    concept: "क, ख, ग, घ — व्यंजन क्रम से चलते हैं।",
  },
  {
    id: "akshar-chitra",
    title: "अक्षर और चित्र",
    concept: "शब्द की पहली आवाज़ उसका पहला अक्षर बताती है।",
  },
  {
    id: "matra",
    title: "मात्राओं की पहचान",
    concept: "मात्रा लगने से अक्षर की आवाज़ बदल जाती है।",
  },
  {
    id: "shabd-banao",
    title: "शब्द बनाओ",
    concept: "अक्षर सही क्रम में जुड़कर शब्द बनाते हैं।",
  },
  {
    id: "rozmarra",
    title: "रोज़मर्रा के शब्द",
    concept: "घर, जानवर और रोज़ की चीज़ों के नाम हिन्दी में।",
  },
  {
    id: "kahaniyan",
    title: "छोटी कविताएँ और कहानियाँ",
    concept: "कहानी सुनकर पात्रों और घटनाओं को समझना।",
  },
  {
    id: "vakya",
    title: "सरल वाक्य",
    concept: "शब्द सही क्रम में खड़े होकर वाक्य बनाते हैं।",
  },
  {
    id: "punaravritti",
    title: "हिंदी पुनरावृत्ति",
    concept: "आवाज़, अक्षर, शब्द और वाक्य — सब एक साथ दोहराना।",
  },
] as const;

export function hindiTopicById(topicId: string | undefined): HindiTopic | undefined {
  return HINDI_TOPICS.find((topic) => topic.id === topicId);
}

/** Subject speech configuration kept with the subject (isolated from others). */
export const HINDI_SPEECH_LANG = "hi-IN";
