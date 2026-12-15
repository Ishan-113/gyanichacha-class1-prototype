import type { LearningActivity } from "@/types/game";

/**
 * Math Adventure — topic-wise learning journey (TEACH → EXPLORE/PRACTICE
 * → ASSESS per topic; see topics.ts). Original supplementary Class 1
 * content authored for this prototype; no NCERT/CBSE chapter is claimed
 * (this repo contains no curriculum source to verify against).
 *
 *   Counting and Quantities           teach → explore → assess
 *   Number Recognition and Sequence   teach → practice → assess
 *   Comparing Numbers                 teach → practice → assess
 *   Shapes and Patterns               teach → practice → assess
 *   Introduction to Addition          teach → explore → practice → assess
 *   Introduction to Subtraction       teach → practice → assess
 *   Revision and Mixed Assessment     revision → friendly checks
 *
 * Teach/explore stops step through `teachSteps` in the speech bubble
 * with the visual as a worked demonstration/manipulation surface and
 * no multiple-choice question. Practice stops scaffold with strategy
 * hints; assess stops use minimal-encouragement hints only.
 */
export const MATH_ACTIVITIES: readonly LearningActivity[] = [
  {
    id: "math-chacha-garden-count",
    subject: "Math",
    topicId: "counting",
    phase: "teach",
    stopLabel: "Stop 1",
    title: "Counting Apples Together",
    locationName: "Chacha's Garden Gate",
    introLine:
      "Good morning! I'm GyaniChacha. In my garden, four shiny apples are smiling on the tree. Today we learn counting together!",
    teachSteps: [
      "Good morning! I'm GyaniChacha. Four shiny apples are smiling on my tree. Today we learn counting — how to know how many things there are.",
      "Here is the counting secret: touch each apple once and say one number word for each touch. Then no apple is skipped, and none is counted twice.",
      "Tap with me: one apple — one! Two apples — two! Three apples — three! Four apples — four! The last number we say tells us how many there are. Four apples!",
    ],
    questionText: "Let's count the apples together",
    questionSpoken: "Touch each apple and say its number with Chacha.",
    correctAnswer: "4",
    options: ["3", "4", "5", "2"],
    xpReward: 10,
    visual: { type: "count", objectKind: "apple", objectLabel: "apple", count: 4 },
    hintLine:
      "Let's tap and count together: one… two… three… four! The last number we say tells us how many apples there are.",
    successLine:
      "Shabash, clever counter! Four apples — 1, 2, 3, 4! You counted every single one.",
    nextLine: "Now into the garden — the stars are waiting to be counted!",
  },
  {
    id: "math-counting-garden",
    subject: "Math",
    topicId: "counting",
    phase: "explore",
    stopLabel: "Stop 2",
    title: "Collect the Twinkling Stars",
    locationName: "Counting Garden",
    introLine:
      "Twinkle, twinkle! Evening has come to the garden, and the stars are playing hide-and-seek. Let's collect them one by one!",
    teachSteps: [
      "Twinkle, twinkle! The stars are playing hide-and-seek in the evening garden. Your job: collect every star, one by one.",
      "Tap a star to collect it — it gets the number one. Tap the next star — number two. Keep going slowly, one tap, one number.",
      "Did any star hide without a number? Collect them all! When every star is collected, the last number you said tells you how many stars there are.",
    ],
    questionText: "Let's collect the twinkling stars",
    questionSpoken: "Tap each star to collect it and count aloud with Chacha.",
    correctAnswer: "8",
    options: ["7", "8", "9", "6"],
    xpReward: 10,
    visual: { type: "count", objectKind: "star", objectLabel: "star", count: 8 },
    hintLine:
      "Touch and say together: one, two, three, four, five, six, seven, eight! Now check — did every star get a number?",
    successLine:
      "Wonderful counting! Eight twinkling stars — you found every last one.",
    nextLine: "The Number Bridge is waiting — but one number is hiding!",
  },
  {
    id: "math-counting-check",
    subject: "Math",
    topicId: "counting",
    phase: "assess",
    stopLabel: "Stop 3",
    title: "Friendly Check: Counting",
    locationName: "Picnic Basket",
    introLine:
      "Friendly check time — no worry at all! Six apples are hiding in the picnic basket, mixed with other things. Find every apple!",
    questionText: "Find every apple hiding in the basket!",
    questionSpoken:
      "Friendly check! Find every apple hiding in the picnic basket.",
    correctAnswer: "found",
    options: ["found", "6", "5"],
    xpReward: 10,
    visual: {
      type: "find-scene",
      items: [
        { id: "ball-1", label: "Ball", kind: "ball" },
        { id: "apple-1", label: "Apple", kind: "apple" },
        { id: "book-1", label: "Book", kind: "book" },
        { id: "apple-2", label: "Apple", kind: "apple" },
        { id: "apple-3", label: "Apple", kind: "apple" },
        { id: "sun-1", label: "Sun", kind: "sun" },
        { id: "apple-4", label: "Apple", kind: "apple" },
        { id: "apple-5", label: "Apple", kind: "apple" },
        { id: "apple-6", label: "Apple", kind: "apple" },
      ],
      targetIds: ["apple-1", "apple-2", "apple-3", "apple-4", "apple-5", "apple-6"],
    },
    hintLine: "Take your time. Find every apple slowly.",
    successLine:
      "Counting check complete! You found and counted six apples hiding in the basket!",
    nextLine: "Now tiptoe to the Number Bridge!",
  },
  {
    id: "math-number-bridge",
    subject: "Math",
    topicId: "number-order",
    phase: "teach",
    stopLabel: "Stop 4",
    title: "Repairing the Number Bridge",
    locationName: "Number Bridge",
    introLine:
      "Tiptoe, tiptoe across the Number Bridge! The numbers stand in order like steps of a ladder — but one step is hiding behind a leaf.",
    teachSteps: [
      "Tiptoe, tiptoe! Numbers stand in order on the bridge, like steps of a ladder: six, seven, then… oh! One step is hiding behind a leaf.",
      "Here is the secret: numbers always stand in the same order. Every number knows exactly which number comes just before it and just after it.",
      "Say the steps with me: six, seven… what comes after seven? Eight! Then nine. The hidden step is eight — six, seven, eight, nine!",
    ],
    questionText: "Let's put the numbers in order",
    questionSpoken: "Say the numbers in order with Chacha and find the hidden step.",
    correctAnswer: "8",
    options: ["8", "7", "9", "10"],
    xpReward: 10,
    visual: { type: "sequence", sequence: [6, 7, null, 9] },
    hintLine:
      "Count on your fingers with me: six, seven… what comes next? Six, seven, eight, nine — which number fits between seven and nine?",
    successLine:
      "Brilliant exploring! Eight was hiding between seven and nine — you found it!",
    nextLine: "Now, two baskets are waiting to be compared!",
  },
  {
    id: "math-sequence-practice",
    subject: "Math",
    topicId: "number-order",
    phase: "practice",
    stopLabel: "Stop 5",
    title: "Bridge Steps to Repair",
    locationName: "Number Bridge",
    introLine:
      "The bridge needs one more step! The numbers stand in order: three, four… then a hidden step, then six. Your turn, bridge builder!",
    questionText: "3, 4, ?, 6 — which number is hiding?",
    questionSpoken:
      "Three, four, blank, six. Which number comes between four and six? Say it or tap it.",
    correctAnswer: "5",
    options: ["5", "4", "6", "7"],
    xpReward: 10,
    visual: { type: "sequence", sequence: [3, 4, null, 6] },
    hintLine:
      "Count on your fingers: three, four… what comes next? Three, four, five, six — five fits between four and six!",
    successLine:
      "Bridge repaired! Five stands between four and six — great ordering!",
    nextLine: "One more bridge step is hiding — steady now!",
  },
  {
    id: "math-sequence-check",
    subject: "Math",
    topicId: "number-order",
    phase: "assess",
    stopLabel: "Stop 6",
    title: "Friendly Check: Number Order",
    locationName: "Number Bridge",
    introLine:
      "Friendly check on the bridge — take a deep breath and look carefully! The steps stand in order: seven, eight… then a hidden step, then ten.",
    questionText: "7, 8, ?, 10 — which number is hiding?",
    questionSpoken:
      "Seven, eight, blank, ten. Which number comes between eight and ten? Say it or tap it.",
    correctAnswer: "9",
    options: ["9", "8", "10", "11"],
    xpReward: 10,
    visual: { type: "sequence", sequence: [7, 8, null, 10] },
    hintLine: "Take your time. Say the numbers in order, slowly.",
    successLine:
      "Number-order check complete! Seven, eight, nine, ten — every number in its place!",
    nextLine: "Now, two baskets are waiting to be compared!",
  },
  {
    id: "math-more-apples",
    subject: "Math",
    topicId: "comparing",
    phase: "teach",
    stopLabel: "Stop 7",
    title: "Comparing Two Baskets",
    locationName: "Two Apple Baskets",
    introLine:
      "Chacha picked apples from two trees. Tree One gave a small basket, and Tree Two gave a big basket. Today we learn comparing: which basket has more?",
    teachSteps: [
      "Chacha picked apples from two trees. Tree One gave a small basket, and Tree Two gave a big basket. Today we learn comparing — finding which group has more.",
      "To compare fairly, count BOTH groups first. The group whose last counting number is bigger has more. Looking can trick us — counting never lies!",
      "Count with me. Tree One's basket: one, two, three — three apples. Tree Two's basket: one, two, three, four, five, six — six apples. Six is bigger than three, so Tree Two's basket has more!",
    ],
    questionText: "Let's see which basket has more",
    questionSpoken: "Count both baskets with Chacha and see which number is bigger.",
    correctAnswer: "6",
    options: ["6", "3", "5", "7"],
    xpReward: 10,
    visual: {
      type: "compare",
      mode: "more",
      objectKind: "apple",
      objectLabel: "apple",
      leftCount: 3,
      rightCount: 6,
      leftLabel: "Basket from Tree One",
      rightLabel: "Basket from Tree Two",
    },
    hintLine:
      "Count Tree One's basket: one, two, three. Now Tree Two's basket: one, two, three, four, five, six. Six is bigger than three — so Tree Two's basket has more!",
    successLine:
      "Super counting, friend! Tree Two's basket has more — six apples beat three!",
    nextLine: "Now let's find the basket with fewer stickers!",
  },
  {
    id: "math-fewer-stickers",
    subject: "Math",
    topicId: "comparing",
    phase: "practice",
    stopLabel: "Stop 8",
    title: "Which Basket Has Fewer?",
    locationName: "Sticker Baskets",
    introLine:
      "I have two baskets of star stickers for good work. One basket is stuffed full, and the other is nearly empty. Count both baskets — the smaller number means fewer!",
    questionText: "Which basket has fewer stickers? How many stickers are in that basket?",
    questionSpoken:
      "Which basket has fewer stickers? Count both baskets, then say how many stickers are in the basket with fewer, or tap it.",
    correctAnswer: "4",
    options: ["4", "7", "5", "3"],
    xpReward: 10,
    visual: {
      type: "compare",
      mode: "fewer",
      objectKind: "star",
      objectLabel: "star",
      leftCount: 7,
      rightCount: 4,
      leftLabel: "First basket",
      rightLabel: "Second basket",
    },
    hintLine:
      "Count the first basket: one, two, three, four, five, six, seven. Now the second: one, two, three, four. Four is smaller than seven — the second basket has fewer!",
    successLine:
      "Sharp eyes! The second basket has fewer — four stickers is smaller than seven.",
    nextLine: "Last one: are two baskets ever exactly the same?",
  },
  {
    id: "math-same-apples",
    subject: "Math",
    topicId: "comparing",
    phase: "assess",
    stopLabel: "Stop 9",
    title: "Are They the Same?",
    locationName: "Lunch Baskets",
    introLine:
      "Chacha packed lunch for two friends — Leela and Arjun. Each lunch basket should have exactly the same number of apples, so nobody feels sad. Count both baskets and see!",
    questionText: "Are the two baskets the same? How many apples are in each basket?",
    questionSpoken:
      "Are the two baskets the same? Count both baskets, then say how many apples are in each basket, or tap it.",
    correctAnswer: "5",
    options: ["5", "4", "6", "3"],
    xpReward: 10,
    visual: {
      type: "compare",
      mode: "same",
      objectKind: "apple",
      objectLabel: "apple",
      leftCount: 5,
      rightCount: 5,
      leftLabel: "Leela's basket",
      rightLabel: "Arjun's basket",
    },
    hintLine: "Take your time. Count both baskets again, slowly.",
    successLine:
      "Comparing complete! Perfect fairness, friend — both baskets have five apples, exactly the same. You count both groups before choosing!",
    nextLine: "Equal baskets packed! Now — shapes are hiding everywhere!",
  },
  {
    id: "math-shapes-circles-squares",
    subject: "Math",
    topicId: "shapes",
    phase: "teach",
    stopLabel: "Stop 10",
    title: "Learning to Spot Shapes",
    locationName: "Shape Hunt Garden",
    introLine:
      "Look around with Chacha's detective eyes! Today we learn shapes — shapes hide in everything around us.",
    teachSteps: [
      "Look around with Chacha's detective eyes! A bangle is round — a circle, with no corners. A kitchen tile is boxy — a square, with four equal sides.",
      "Detective trick: run your finger along the edge. Circles are smooth and round. Squares are boxy. Triangles end in a point, and rectangles are long and flat.",
      "Let's hunt! Tap only the round circles and boxy squares: one, two, three, four, five! Skip the pointy triangles and long rectangles. Listen to the pattern: circle, square, circle, square…",
    ],
    questionText: "Let's spot the circles and squares",
    questionSpoken: "Look carefully with Chacha and tap only the circles and squares.",
    correctAnswer: "5",
    options: ["4", "5", "6", "3"],
    xpReward: 10,
    visual: {
      type: "shapes",
      shapes: ["circle", "square", "triangle", "circle", "rectangle", "square", "circle", "triangle"],
      targets: ["circle", "square"],
    },
    hintLine:
      "Touch only the round circles and boxy squares. Skip the pointy triangles and long rectangles. Count with me: one, two, three, four, five!",
    successLine:
      "Found them, detective! Three circles and two squares make five shapes altogether.",
    nextLine: "Now hunt for triangles and rectangles!",
  },
  {
    id: "math-shapes-triangles-rectangles",
    subject: "Math",
    topicId: "shapes",
    phase: "practice",
    stopLabel: "Stop 11",
    title: "Triangles and Rectangles Hunt",
    locationName: "Kite Flying Field",
    introLine:
      "My kite is a triangle — see its three pointy corners? A door is a rectangle — long and flat, like a book. Look carefully and count only the triangles and rectangles hiding here.",
    questionText: "How many triangles and rectangles are there altogether?",
    questionSpoken:
      "How many triangles and rectangles are there altogether? Look carefully, count only triangles and rectangles, then say the number or tap it.",
    correctAnswer: "6",
    options: ["5", "6", "7", "4"],
    xpReward: 10,
    visual: {
      type: "shapes",
      shapes: ["triangle", "rectangle", "circle", "triangle", "square", "rectangle", "triangle", "rectangle"],
      targets: ["triangle", "rectangle"],
    },
    hintLine:
      "Touch only the pointy triangles and long rectangles. Skip the round circles and boxy squares. Count with me: one, two, three, four, five, six!",
    successLine:
      "Sharp shape hunting! Three triangles and three rectangles make six shapes altogether.",
    nextLine: "My baskets are empty — let's fill them by joining groups!",
  },
  {
    id: "math-shapes-check",
    subject: "Math",
    topicId: "shapes",
    phase: "assess",
    stopLabel: "Stop 12",
    title: "Friendly Check: Squares",
    locationName: "Sandwich Picnic",
    introLine:
      "Friendly check in the shape garden — no worry, just look carefully! Our sandwich boxes are squares. Can you find every square hiding at the picnic?",
    questionText: "How many squares are there?",
    questionSpoken:
      "How many squares are there? Look carefully and count only the squares, then say the number or tap it.",
    correctAnswer: "3",
    options: ["2", "3", "4", "5"],
    xpReward: 10,
    visual: {
      type: "shapes",
      shapes: ["square", "circle", "triangle", "square", "rectangle", "circle", "square", "rectangle"],
      targets: ["square"],
    },
    hintLine: "Take your time. Count only the boxy squares.",
    successLine:
      "Shapes check complete! Three squares at the picnic — you found them by looking. Circles, squares, triangles, rectangles: shape detective!",
    nextLine: "Now to the orchard — groups are waiting to be joined!",
  },
  {
    id: "math-little-orchard",
    subject: "Math",
    topicId: "addition",
    phase: "teach",
    stopLabel: "Stop 13",
    title: "Putting Groups Together",
    locationName: "Little Orchard",
    introLine: "See? Two little groups of apples sitting in my orchard!",
    teachSteps: [
      "See my orchard? Apples sit in little groups — two apples here, and two more apples there. Today we learn joining: putting groups together.",
      "When we join groups, nobody disappears — every apple still counts! We count the first group, then keep counting the second group.",
      "Tap with me: first group — one, two. Second group — three, four! Two apples joined with two more apples make four apples altogether.",
    ],
    questionText: "Let's put the groups together",
    questionSpoken: "Count the first group, then the second group, with Chacha.",
    correctAnswer: "4",
    options: ["2", "4", "3", "5"],
    xpReward: 10,
    visual: {
      type: "groups",
      objectKind: "apple",
      objectLabel: "apple",
      groups: 2,
      perGroup: 2,
    },
    hintLine: "Count the first group: 1, 2. Now the second group: 3, 4!",
    successLine:
      "Groups joined! Two apples and two more apples make four altogether — joining groups makes a bigger number!",
    nextLine: "Now join two baskets of apples yourself!",
  },
  {
    id: "math-join-apples",
    subject: "Math",
    topicId: "addition",
    phase: "explore",
    stopLabel: "Stop 14",
    title: "Join the Apple Baskets",
    locationName: "Apple Gathering",
    introLine:
      "Your turn to join! Chacha picked three apples into a basket. Plop! Two more apples fell from the tree.",
    teachSteps: [
      "Your turn to join, builder! Three apples are in my basket. Plop! Two more apples fell from the tree.",
      "Tap the apples in my basket and count them: one, two, three. Tap the fallen apples: one, two.",
      "Now slide the groups together and count everybody in the combined group: one, two, three, four, five! Joining groups made a bigger number.",
    ],
    questionText: "Let's join the apple groups",
    questionSpoken: "Tap both groups, slide them together, and count everyone with Chacha.",
    correctAnswer: "5",
    options: ["5", "4", "6", "3"],
    xpReward: 10,
    visual: {
      type: "join",
      objectKind: "apple",
      objectLabel: "apple",
      firstCount: 3,
      secondCount: 2,
      firstLabel: "Apples in my basket",
      secondLabel: "Apples from the tree",
      combinedLabel: "All apples together",
    },
    hintLine:
      "Count the first basket: one, two, three. Count the fallen apples: one, two. Now count everyone together: one, two, three, four, five!",
    successLine:
      "Joined perfectly! Three apples and two more apples make five altogether.",
    nextLine: "A bigger joining job — can we make nine?",
  },
  {
    id: "math-join-stickers",
    subject: "Math",
    topicId: "addition",
    phase: "practice",
    stopLabel: "Stop 15",
    title: "Joining Sticker Baskets",
    locationName: "Sticker Shop",
    introLine:
      "Two sticker baskets for our class wall! The first basket has four star stickers, and the second basket has five more. Join the baskets and count every sticker.",
    questionText: "Four stickers and five more stickers — how many stickers altogether?",
    questionSpoken:
      "Four stickers and five more stickers — how many stickers altogether? Count both baskets, then say the number or tap it.",
    correctAnswer: "9",
    options: ["9", "8", "10", "7"],
    xpReward: 10,
    visual: {
      type: "join",
      objectKind: "star",
      objectLabel: "star",
      firstCount: 4,
      secondCount: 5,
      firstLabel: "First basket",
      secondLabel: "Second basket",
      combinedLabel: "All stickers together",
    },
    hintLine:
      "Start at four and count on: four… five, six, seven, eight, nine! Joining four and five gives nine stickers.",
    successLine:
      "Nine stickers joined! You counted on from four all the way to nine.",
    nextLine: "Joining done! Now some apples will roll away…",
  },
  {
    id: "math-addition-check",
    subject: "Math",
    topicId: "addition",
    phase: "assess",
    stopLabel: "Stop 16",
    title: "Friendly Check: Joining",
    locationName: "Star Sticker Shop",
    introLine:
      "Friendly check in the sticker shop — no worry, just join and build! Two stickers joined with four more stickers. Build the joined group on the ten-frame!",
    questionText: "Join 2 and 4 stickers — build 6 counters!",
    questionSpoken:
      "Join two stickers and four more stickers. Build six counters on the ten-frame.",
    correctAnswer: "6",
    options: ["6", "5", "7", "4"],
    xpReward: 10,
    visual: { type: "ten-frame", target: 6, objectKind: "star" },
    hintLine: "Take your time. Fill the ten-frame slowly, counting each counter.",
    successLine:
      "Addition check complete! Two joined with four makes six — joining groups makes a bigger number!",
    nextLine: "Joining done! Now some apples will roll away…",
  },
  {
    id: "math-takeaway-apples",
    subject: "Math",
    topicId: "subtraction",
    phase: "teach",
    stopLabel: "Stop 17",
    title: "When Apples Roll Away",
    locationName: "Apple Tree Shade",
    introLine:
      "Six shiny apples were resting under the tree. Plop, plop! Today we learn taking away — when some objects go, fewer are left.",
    teachSteps: [
      "Six shiny apples were resting under my tree. Plop, plop! Two apples rolled away down the hill. Today we learn taking away.",
      "Taking away means some objects leave the group, so fewer remain. We start with six, two go away, and we count only the apples that stayed.",
      "Count the apples that are left with me: one, two, three, four! Six apples, take away two, leaves four apples. Taking away leaves a smaller number.",
    ],
    questionText: "Let's see which apples are left",
    questionSpoken: "Count only the apples that stayed, with Chacha.",
    correctAnswer: "4",
    options: ["4", "3", "5", "6"],
    xpReward: 10,
    visual: {
      type: "takeaway",
      objectKind: "apple",
      objectLabel: "apple",
      startCount: 6,
      takeCount: 2,
      startLabel: "Apples under the tree",
      takenLabel: "Rolled away",
      remainingLabel: "Apples left",
    },
    hintLine:
      "Look at the apples that are left and count them: one, two, three, four. Six take away two leaves four apples.",
    successLine:
      "Four apples left! You counted what remained after two rolled away.",
    nextLine: "A bigger taking-away puzzle is waiting!",
  },
  {
    id: "math-takeaway-stickers",
    subject: "Math",
    topicId: "subtraction",
    phase: "practice",
    stopLabel: "Stop 18",
    title: "Sharing Stickers",
    locationName: "Classroom Wall",
    introLine:
      "Nine star stickers were shining on our classroom wall. Chacha gave four stickers to my friends for their good work. Count the stickers still shining on the wall!",
    questionText: "Nine stickers were on the wall. Four were given away. How many stickers are left?",
    questionSpoken:
      "Nine stickers were on the wall. Four were given away. How many stickers are left? Count the stickers that are left, then say the number or tap it.",
    correctAnswer: "5",
    options: ["5", "4", "6", "9"],
    xpReward: 10,
    visual: {
      type: "takeaway",
      objectKind: "star",
      objectLabel: "star",
      startCount: 9,
      takeCount: 4,
      startLabel: "Stickers on the wall",
      takenLabel: "Given to friends",
      remainingLabel: "Stickers left",
    },
    hintLine:
      "Count only the stickers still on the wall: one, two, three, four, five. Nine take away four leaves five stickers.",
    successLine:
      "Five stickers left shining! Sharing four from nine leaves five.",
    nextLine: "Time to revise everything — like a treasure hunt!",
  },
  {
    id: "math-subtraction-check",
    subject: "Math",
    topicId: "subtraction",
    phase: "assess",
    stopLabel: "Stop 19",
    title: "Friendly Check: Taking Away",
    locationName: "Apple Plate",
    introLine:
      "Friendly check at the apple plate — take a deep breath! Seven apples sat on the plate. Chacha took three apples for our picnic. Build the apples that are left!",
    questionText: "Seven take away three — build the 4 apples left!",
    questionSpoken:
      "Seven apples take away three leaves four. Build four counters on the ten-frame.",
    correctAnswer: "4",
    options: ["4", "3", "5", "7"],
    xpReward: 10,
    visual: { type: "ten-frame", target: 4, objectKind: "apple" },
    hintLine: "Take your time. Build the apples still on the plate, one by one.",
    successLine:
      "Subtraction check complete! Seven take away three leaves four — taking away leaves a smaller number!",
    nextLine: "Time to revise everything — like a treasure hunt!",
  },
  {
    id: "math-revision-count10",
    subject: "Math",
    topicId: "revision",
    phase: "revision",
    stopLabel: "Stop 20",
    title: "Revision Treasure Hunt",
    locationName: "Treasure Garden",
    introLine:
      "Treasure hunt time — no running needed! Ten shiny stars are twinkling in the treasure garden. Touch each star slowly and count all the way to ten.",
    questionText: "Revision time! How many stars are twinkling in the treasure garden?",
    questionSpoken:
      "Revision time! How many stars are twinkling in the treasure garden? Tap each star and count, then say the number or tap it.",
    correctAnswer: "10",
    options: ["10", "9", "8", "11"],
    xpReward: 10,
    visual: { type: "count", objectKind: "star", objectLabel: "star", count: 10 },
    hintLine:
      "Touch and count together: one, two, three, four, five, six, seven, eight, nine, ten! The last number tells us how many stars there are.",
    successLine:
      "Treasure found! Ten stars counted — your clever counting fingers remember everything!",
    nextLine: "Almost there — two friendly checks are waiting.",
  },
  {
    id: "math-check-takeaway",
    subject: "Math",
    topicId: "revision",
    phase: "assess",
    stopLabel: "Check 1",
    title: "Friendly Check: Take Away",
    locationName: "Chacha's Check Garden",
    introLine:
      "Friendly check time — no worry at all, just show Chacha what you know! Eight apples sat on a plate. Naughty monkeys took three apples away. Count the apples still on the plate!",
    questionText: "Eight apples were on the plate. Monkeys took three. How many apples are left?",
    questionSpoken:
      "Eight apples were on the plate. Monkeys took three. How many apples are left? Count the apples on the plate, then say the number or tap it.",
    correctAnswer: "5",
    options: ["5", "3", "6", "8"],
    xpReward: 10,
    visual: {
      type: "takeaway",
      objectKind: "apple",
      objectLabel: "apple",
      startCount: 8,
      takeCount: 3,
      startLabel: "Apples on the plate",
      takenLabel: "Taken by monkeys",
      remainingLabel: "Apples still on the plate",
    },
    hintLine: "Take your time. Count the apples still on the plate.",
    successLine:
      "Lovely checking! Eight take away three leaves five apples on the plate.",
    nextLine: "One last friendly check — shapes are hiding in the picnic!",
  },
  {
    id: "math-check-shapes",
    subject: "Math",
    topicId: "revision",
    phase: "assess",
    stopLabel: "Check 2",
    title: "Friendly Check: Shapes",
    locationName: "Picnic Shape Garden",
    introLine:
      "Last friendly check at our picnic! The round plates are circles, and the boxy sandwich boxes are squares. Pointy triangles and long rectangles are hiding on the blanket too. Count only circles and squares!",
    questionText: "How many circles and squares are there altogether?",
    questionSpoken:
      "How many circles and squares are there altogether? Count only the circles and squares, then say the number or tap it.",
    correctAnswer: "5",
    options: ["5", "4", "6", "7"],
    xpReward: 10,
    visual: {
      type: "shapes",
      shapes: ["square", "circle", "triangle", "square", "rectangle", "circle", "square", "triangle"],
      targets: ["circle", "square"],
    },
    hintLine: "Take your time. Count only the circles and squares.",
    successLine:
      "Final check complete — two circles and three squares make five! GyaniChacha is so proud of you!",
    nextLine: "You finished the whole adventure — well done, explorer!",
  },
];
