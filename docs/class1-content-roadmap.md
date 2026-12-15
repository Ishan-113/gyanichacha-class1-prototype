# GyaniChacha Class 1 Content Roadmap

Status: foundation plan for the prototype in this repository.
Alignment note: objectives below describe foundational Class 1 outcomes in
plain language. **No NCERT/CBSE chapter numbers or titles are claimed** —
this repo contains no curriculum source to verify against. Map every unit
to the official rationalised Class 1 textbooks before making external
alignment claims.

## 1. How lessons are added today (audit)

The adventure shell is data-driven; adding a Maths lesson needs no new
component code as long as it fits the existing schema:

1. Add one `LearningActivity` entry to `src/features/math/activities.ts`
   (`subject`, `title`, `locationName`, `introLine`, `questionText`,
   `questionSpoken`, `correctAnswer`, `options`, `xpReward`, `visual`,
   `hintLine`, `successLine`, `nextLine` — see `src/types/game.ts`).
2. Pick a supported visual: `count` (apple/star objects the child taps to
   count), `sequence` (number order with one `null`), or `groups`
   (currently rendered as `a × b = ?`).
3. Keep the answer numeric: tap options are numbers and voice answers are
   judged by `src/lib/speech/normalizeAnswer.ts` (digits and English number
   words zero–twenty; the last number spoken wins, so counting aloud and
   self-correction work). Speech is `en-IN` only (`src/config/index.ts`).
4. Progression, XP, stars, JourneyMap and the completion reward derive
   from the activities array automatically
   (`src/lib/game/useAdventureProgress.ts`, `MathAdventure.tsx`).

Known limits that gate later subjects/units (sequence new visuals before
authoring content that needs them — no shallow substitutes):

- Answers are numbers only → English/EVS/Hindi need a text/picture answer
  type and matching evaluation before their lessons can be genuine.
- Visuals cover counting, order and groups only → comparison, shapes and
  joining/separating addition need new `ActivityVisual` variants.
- One speech locale (`en-IN`) → Hindi lessons need per-lesson locale for
  recognition/TTS. Rendering support is ready: Noto Sans Devanagari is
  already loaded in `src/app/globals.css`.

## 2. Reusable lesson-authoring template (existing schema, no parallel system)

Every lesson is one stop in the journey and must carry all story beats:

| Field | Beat | Authoring rule |
| --- | --- | --- |
| `introLine` | Story + gentle explanation (spoken) | 2–3 short sentences, warm Chacha voice, one new idea |
| `questionText` / `questionSpoken` | One question | Ask what the visual shows; spoken form says “say it or tap it” |
| `visual` | Hands-on interaction | Child manipulates (taps/counts) before answering |
| `options` | Choices | 4 plausible neighbours; exactly one correct |
| `hintLine` | Scaffolded help | Give a counting/looking strategy, not only the answer |
| `successLine` | Feedback + reward moment | Name what the child did (“You counted every star”) |
| `nextLine` | Bridge | One warm line into the next stop |

QA checklist before merging a lesson: correct answer equals the visual
(e.g. tapped objects = `count` = `correctAnswer`); options unique and
include the correct answer once; spoken text reads naturally at rate 0.95;
language is speakable by a 6-year-old (short sentences, familiar Indian
home/garden/school words); no timers, no XP loss (existing shell rules);
`npm run lint`, `npx tsc --noEmit`, `npm run build` pass.

## 3. Roadmap

### Mathematics (implementing now, in this order)

| Unit | Learning objectives (foundational, Class 1) | Status / needs |
| --- | --- | --- |
| 1. Counting & cardinality 1–5 | Touch-and-count; last number word tells “how many”; voice/tap answers | Done — Lesson 1 apples to 4 |
| 2. Numbers to 10: recognition & order | Count larger sets to 8–10; recognise numerals 1–10; number-word ↔ numeral; before/after/between; missing number in order | Done — Stops 2–3 upgraded |
| 3. Comparison | More/fewer/same; bigger/smaller sets to 10; language of comparison | Done — two-set `compare` visual + Stops 4–6 (more/fewer/same) |
| 4. Shapes | Recognise circle/square/triangle/rectangle in objects around the child; count/find a named shape | Done — `shapes` visual, Stops 8–9 + Check 2 |
| 5. Addition/subtraction within 10 | Joining and separating concrete sets; count-all strategy; then number sentences | Done — `join`/`takeaway` visuals, Stops 10–13 + Check 1 |
| 6. Revision & assessment | Mixed counting/order/comparison/groups/shapes/add/subtract; friendly no-penalty checks | Done — Stop 14 revision, Checks 1–2 (Stops 15–16) |

Existing Stop 4 (Little Orchard, 2 × 2 as groups) stays as a gentle
pre-grouping experience after Unit 2 and before formal addition.

### English (later — needs text/picture answers)

Objectives: enjoy rhymes and short stories; listen and respond orally;
hear initial sounds and rhyme; recognise letters/sounds in meaningful
home words; everyday vocabulary (greetings, family, food, animals).
Gate: picture/word choice interaction + word-answer evaluation; spoken
answers in `en-IN` exist, but judging arbitrary words does not.

### EVS (later — needs picture identification)

Objectives: observe surroundings; five senses; plants and animals around
the home; body, family and home; weather/seasons by looking and talking.
Gate: picture-identification/label-matching interaction; story-led voice
narration can reuse `speakText` unchanged.

### Hindi (later — needs locale plumbing)

Objectives: oral Hindi for classroom/home talk; everyday vocabulary and
rhymes/stories; listening discrimination of sounds; akshara awareness
through meaningful words. Gate: per-lesson speech locale (recognition +
TTS) and Hindi answer evaluation; Devanagari fonts already load.

## 4. Teaching-cycle redesign (audit outcome)

Audit of the previous 16 stops: every stop was a question → options →
feedback cycle. In cycle terms they were guided practice at best (one
sentence of story, answer revealed only via the post-error hint), with
two revision and two assessment stops at the end; **none** introduced or
demonstrated a concept before asking, and the interaction verb never
changed (tap objects, pick a number). Repetition was highest in counting
(Stops 1, 2, 14) and shapes (three near-identical hunts).

Corrected structure (22 stops, all original 16 ids preserved, 6 stops
added to complete cycles): stops carry `topicId` + `phase`
(`teach | explore | practice | assess | revision`, see `src/types/game.ts`
and `src/features/math/topics.ts`). Teach/explore stops step through
`teachSteps` (story → why → worked demonstration) in the speech bubble
with the visual as demonstration/manipulation surface and **no
multiple-choice UI**; practice keeps strategy hints; assess hints are
minimal encouragement only, with topic-recap success lines. Mechanics
per topic: collecting (count), repairing a sequence bridge, sorting/
comparing baskets, shape hunting by looking, joining groups, taking
away/sharing. Still incomplete: true drag-and-drop/pattern-building
mechanics, per-topic pattern lessons beyond teach-step references, unit
selection and persisted progress/unlock state (journey is still linear
in-session), and any NCERT/CBSE mapping (unverified — no source in repo).

## 5. Sequencing rule

Content ships only when its interaction exists: Maths Units 1–6 now run
on the count/sequence/groups/compare/shapes/join/takeaway visuals and
numeric voice, each landed with its small visual extension first and
tested against the current shell. English, EVS and Hindi follow the same
rule — no numeric-answer workarounds that would teach the wrong skill.
Note: the shell is one linear journey (now 22 stops in 7 topic sections);
unit selection is the next architectural step before adding another subject.
