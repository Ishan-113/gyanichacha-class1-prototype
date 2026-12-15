import type { CharacterMood } from "@/types/game";

/**
 * Subject mascots — GyaniChacha's teaching partners.
 *
 * Original interim vector artwork (v1) drawn to sit in the same flat,
 * soft, ink-outlined family as the existing Chacha/Lizard mascots
 * (280×320 / 260×262 canvases). Final production character sheets with
 * richer rendering still need dedicated designed assets; these slots,
 * moods and integration points are production-ready regardless.
 *
 * GyaniChacha (ChachaMascot) remains the platform identity and is not
 * modified by this component.
 */

export type MascotMood =
  | "idle"
  | "happy"
  | "curious"
  | "thinking"
  | "explaining"
  | "celebrating"
  | "encouraging"
  | "surprised";

export type SubjectMascotKind = "math" | "english" | "evs" | "hindi";

export interface SubjectMascotMeta {
  readonly name: string;
  readonly subjectLabel: string;
  readonly description: string;
}

export const SUBJECT_MASCOT_META: Readonly<
  Record<SubjectMascotKind, SubjectMascotMeta>
> = {
  math: {
    name: "Ganit Gajju",
    subjectLabel: "Mathematics",
    description:
      "Ganit Gajju, the clever baby elephant who loves numbers and puzzles",
  },
  english: {
    name: "Polly",
    subjectLabel: "English",
    description:
      "Polly, the friendly parrot who loves sounds, words and stories",
  },
  evs: {
    name: "Tara",
    subjectLabel: "EVS",
    description:
      "Tara, the young tiger explorer who loves nature and discovery",
  },
  hindi: {
    name: "Moru",
    subjectLabel: "Hindi",
    description:
      "Moru, the cheerful young peacock who loves Hindi letters, poems and stories",
  },
};

/** Map the learning shell's CharacterMood onto mascot expressions. */
export function mascotMoodFromCharacterMood(mood: CharacterMood): MascotMood {
  switch (mood) {
    case "idle":
      return "curious";
    case "happy":
      return "happy";
    case "thinking":
      return "thinking";
    case "encouraging":
      return "encouraging";
    case "celebrating":
      return "celebrating";
  }
}

/** Existing CSS mascot motion classes (globals.css), by expression. */
const MASCOT_CSS_MOOD: Readonly<Record<MascotMood, string>> = {
  idle: "idle",
  happy: "happy",
  curious: "idle",
  thinking: "thinking",
  explaining: "idle",
  celebrating: "celebrating",
  encouraging: "encouraging",
  surprised: "happy",
};

const INK = "#22304F";

interface FaceProps {
  readonly mood: MascotMood;
  readonly leftCx: number;
  readonly rightCx: number;
  readonly eyeCy: number;
  readonly browCy: number;
  readonly mouthCy: number;
  readonly mouthWidth?: number;
}

/** Shared expressive face: consistent eye design across the family. */
function Face({ mood, leftCx, rightCx, eyeCy, browCy, mouthCy, mouthWidth = 16 }: FaceProps) {
  const closedHappy = mood === "happy" || mood === "celebrating";
  const pupilDx = mood === "thinking" ? 4 : 0;
  const raisedBrow = mood === "curious" || mood === "surprised";
  const oneBrow = mood === "thinking" || mood === "curious";
  const eyeR = mood === "surprised" ? 11 : 9;

  const browPath = (cx: number, lift: number) =>
    `M${cx - 13} ${browCy - lift}c8-6 18-6 26 0`;

  return (
    <g>
      {/* Brows */}
      <g fill="none" stroke={INK} strokeWidth="4.5" strokeLinecap="round">
        <path d={browPath(leftCx, raisedBrow ? 7 : 2)} />
        <path d={browPath(rightCx, raisedBrow && !oneBrow ? 7 : oneBrow ? 0 : 2)} />
      </g>
      {/* Eyes */}
      {closedHappy ? (
        <g fill="none" stroke={INK} strokeWidth="4.5" strokeLinecap="round">
          <path d={`M${leftCx - 10} ${eyeCy}c6-8 14-8 20 0`} />
          <path d={`M${rightCx - 10} ${eyeCy}c6-8 14-8 20 0`} />
        </g>
      ) : (
        <g>
          <ellipse cx={leftCx} cy={eyeCy} rx={eyeR} ry={eyeR + 2} fill="#FFFFFF" stroke={INK} strokeWidth="3.2" />
          <ellipse cx={rightCx} cy={eyeCy} rx={eyeR} ry={eyeR + 2} fill="#FFFFFF" stroke={INK} strokeWidth="3.2" />
          <circle cx={leftCx + pupilDx} cy={eyeCy + 1} r="4.6" fill={INK} />
          <circle cx={rightCx + pupilDx} cy={eyeCy + 1} r="4.6" fill={INK} />
          <circle cx={leftCx + pupilDx + 1.6} cy={eyeCy - 1.4} r="1.6" fill="#FFFFFF" />
          <circle cx={rightCx + pupilDx + 1.6} cy={eyeCy - 1.4} r="1.6" fill="#FFFFFF" />
        </g>
      )}
      {/* Cheeks */}
      <ellipse cx={leftCx - 22} cy={eyeCy + 16} rx="8" ry="5" fill="#E8836B" opacity="0.45" />
      <ellipse cx={rightCx + 22} cy={eyeCy + 16} rx="8" ry="5" fill="#E8836B" opacity="0.45" />
      {/* Mouth */}
      {mood === "explaining" || mood === "celebrating" ? (
        <g>
          <ellipse cx={(leftCx + rightCx) / 2} cy={mouthCy + 4} rx={mouthWidth / 2 + 2} ry="9" fill="#7A3B2E" stroke={INK} strokeWidth="3" />
          <ellipse cx={(leftCx + rightCx) / 2} cy={mouthCy + 8} rx={mouthWidth / 4} ry="4" fill="#E8836B" />
        </g>
      ) : mood === "surprised" ? (
        <circle cx={(leftCx + rightCx) / 2} cy={mouthCy + 4} r="7" fill="#7A3B2E" stroke={INK} strokeWidth="3" />
      ) : mood === "thinking" ? (
        <path d={`M${(leftCx + rightCx) / 2 - 8} ${mouthCy + 4}h16`} stroke={INK} strokeWidth="4" strokeLinecap="round" />
      ) : (
        <path
          d={`M${(leftCx + rightCx) / 2 - mouthWidth / 2} ${mouthCy}c${mouthWidth / 3} 8 ${mouthWidth * (2 / 3)} 8 ${mouthWidth} 0`}
          fill="none"
          stroke={INK}
          strokeWidth="4"
          strokeLinecap="round"
        />
      )}
    </g>
  );
}

function wrap(mood: MascotMood, children: React.ReactNode) {
  return (
    <>
      {children}
      {mood === "celebrating" ? (
        <g aria-hidden="true">
          <circle cx="28" cy="42" r="5" fill="#FFB340" />
          <circle cx="212" cy="36" r="5" fill="#E86A92" />
          <path d="M24 78l10 4-6 8" fill="none" stroke="#2F7FB8" strokeWidth="4" strokeLinecap="round" />
          <path d="M214 74l-10 5 7 7" fill="none" stroke="#58B368" strokeWidth="4" strokeLinecap="round" />
        </g>
      ) : null}
    </>
  );
}

function GanitGajju({ mood }: { readonly mood: MascotMood }) {
  return (
    <svg viewBox="0 0 240 240" className="h-full w-full" aria-hidden="true" focusable="false">
      {wrap(mood, (
        <g>
          {/* Tail */}
          <path d="M58 196c-14 4-20 14-16 26" fill="none" stroke="#5DA9D6" strokeWidth="9" strokeLinecap="round" />
          {/* Ears */}
          <ellipse cx="46" cy="104" rx="27" ry="36" fill="#5DA9D6" stroke={INK} strokeWidth="4.5" />
          <ellipse cx="46" cy="106" rx="15" ry="22" fill="#F4BC8C" />
          <ellipse cx="194" cy="104" rx="27" ry="36" fill="#5DA9D6" stroke={INK} strokeWidth="4.5" />
          <ellipse cx="194" cy="106" rx="15" ry="22" fill="#F4BC8C" />
          {/* Body */}
          <ellipse cx="120" cy="202" rx="64" ry="38" fill="#5DA9D6" stroke={INK} strokeWidth="5" />
          <ellipse cx="120" cy="212" rx="34" ry="22" fill="#FFF3D9" />
          <ellipse cx="78" cy="234" rx="20" ry="10" fill="#5DA9D6" stroke={INK} strokeWidth="4" />
          <ellipse cx="162" cy="234" rx="20" ry="10" fill="#5DA9D6" stroke={INK} strokeWidth="4" />
          {/* Head */}
          <ellipse cx="120" cy="102" rx="66" ry="58" fill="#7FB8DE" stroke={INK} strokeWidth="5" />
          <path d="M104 48c4-8 12-10 18-6M124 44c5-7 13-7 17-2" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
          {/* Tusks */}
          <path d="M96 142c-2 10-8 16-14 18 8 2 14-3 17-10Z" fill="#FFFFFF" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M144 142c2 10 8 16 14 18-8 2-14-3-17-10Z" fill="#FFFFFF" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
          {/* Number badge */}
          <g className="mascot-accessory">
            <circle cx="180" cy="184" r="21" fill="#FFB340" stroke={INK} strokeWidth="3.4" />
            <text x="180" y="190" textAnchor="middle" fontSize="15" fontWeight="800" fill={INK}>123</text>
          </g>
          <Face mood={mood} leftCx={94} rightCx={146} eyeCy={96} browCy={76} mouthCy={148} mouthWidth={20} />
          {/* Trunk over the mouth area */}
          <path d="M120 118c0 18-2 30 4 42 4 8 14 10 20 5" fill="none" stroke="#5DA9D6" strokeWidth="17" strokeLinecap="round" />
          <path d="M120 118c0 18-2 30 4 42 4 8 14 10 20 5" fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" opacity="0.35" />
        </g>
      ))}
    </svg>
  );
}

function Polly({ mood }: { readonly mood: MascotMood }) {
  return (
    <svg viewBox="0 0 240 240" className="h-full w-full" aria-hidden="true" focusable="false">
      {wrap(mood, (
        <g>
          {/* Tail feathers */}
          <rect x="52" y="160" width="18" height="62" rx="9" fill="#2AA198" stroke={INK} strokeWidth="3.6" transform="rotate(16 61 190)" />
          <rect x="72" y="166" width="18" height="62" rx="9" fill="#E8B93B" stroke={INK} strokeWidth="3.6" transform="rotate(6 81 196)" />
          {/* Body */}
          <ellipse cx="118" cy="158" rx="56" ry="64" fill="#58B368" stroke={INK} strokeWidth="5" />
          <ellipse cx="118" cy="172" rx="32" ry="42" fill="#DFF5D2" />
          <ellipse cx="66" cy="158" rx="15" ry="34" fill="#2AA198" stroke={INK} strokeWidth="4" transform="rotate(12 66 158)" />
          <ellipse cx="172" cy="158" rx="15" ry="34" fill="#E8832E" stroke={INK} strokeWidth="4" transform="rotate(-12 172 158)" />
          {/* Head */}
          <circle cx="120" cy="82" r="50" fill="#58B368" stroke={INK} strokeWidth="5" />
          <path d="M104 36c-4-10 2-18 10-20M122 32c0-11 8-16 14-14M140 38c5-9 13-10 17-5" fill="none" stroke="#2AA198" strokeWidth="6" strokeLinecap="round" />
          <ellipse cx="80" cy="86" rx="15" ry="18" fill="#FFFFFF" opacity="0.85" />
          <ellipse cx="160" cy="86" rx="15" ry="18" fill="#FFFFFF" opacity="0.85" />
          <Face mood={mood} leftCx={96} rightCx={144} eyeCy={82} browCy={62} mouthCy={112} mouthWidth={4} />
          {/* Beak over the small mouth area */}
          <path d="M108 104c6 10 18 10 24 0-4 12-8 18-12 22-4-4-8-10-12-22Z" fill="#E8832E" stroke={INK} strokeWidth="3.4" strokeLinejoin="round" />
          {/* Feet */}
          <path d="M96 220v10M88 232h16M138 220v10M130 232h16" stroke="#E8832E" strokeWidth="5" strokeLinecap="round" />
          {/* Book accessory */}
          <g transform="rotate(10 188 196)" className="mascot-accessory">
            <rect x="166" y="176" width="42" height="34" rx="5" fill="#2F7FB8" stroke={INK} strokeWidth="3.4" />
            <path d="M187 176v34" stroke="#FFFFFF" strokeWidth="3" />
            <text x="187" y="200" textAnchor="middle" fontSize="19" fontWeight="800" fill="#FFFFFF">A</text>
          </g>
        </g>
      ))}
    </svg>
  );
}

function Tara({ mood }: { readonly mood: MascotMood }) {
  return (
    <svg viewBox="0 0 240 240" className="h-full w-full" aria-hidden="true" focusable="false">
      {wrap(mood, (
        <g>
          {/* Tail */}
          <path d="M60 200c-16 2-26 12-24 26" fill="none" stroke="#F29B4A" strokeWidth="10" strokeLinecap="round" />
          <path d="M44 216l8 4M40 206l8 2" stroke="#8A4B2A" strokeWidth="4" strokeLinecap="round" />
          {/* Backpack (behind body, explorer side) */}
          <g className="mascot-accessory">
            <rect x="176" y="150" width="40" height="52" rx="12" fill="#3E8E52" stroke={INK} strokeWidth="4" />
            <rect x="186" y="168" width="20" height="18" rx="5" fill="#2F6B3E" stroke={INK} strokeWidth="2.6" />
            <ellipse cx="196" cy="144" rx="13" ry="8" fill="#58B368" stroke={INK} strokeWidth="2.6" transform="rotate(-24 196 144)" />
          </g>
          {/* Body */}
          <ellipse cx="116" cy="202" rx="62" ry="38" fill="#F29B4A" stroke={INK} strokeWidth="5" />
          <ellipse cx="116" cy="212" rx="32" ry="22" fill="#FFF3D9" />
          <path d="M70 196l14 4M164 196l-14 4" stroke="#8A4B2A" strokeWidth="4.4" strokeLinecap="round" />
          <ellipse cx="78" cy="234" rx="19" ry="9" fill="#F29B4A" stroke={INK} strokeWidth="4" />
          <ellipse cx="154" cy="234" rx="19" ry="9" fill="#F29B4A" stroke={INK} strokeWidth="4" />
          {/* Ears */}
          <circle cx="66" cy="52" r="17" fill="#F29B4A" stroke={INK} strokeWidth="4.4" />
          <circle cx="66" cy="54" r="8" fill="#F4BC8C" />
          <circle cx="174" cy="52" r="17" fill="#F29B4A" stroke={INK} strokeWidth="4.4" />
          <circle cx="174" cy="54" r="8" fill="#F4BC8C" />
          {/* Head */}
          <ellipse cx="120" cy="104" rx="66" ry="58" fill="#F29B4A" stroke={INK} strokeWidth="5" />
          <g stroke="#8A4B2A" strokeWidth="4.4" strokeLinecap="round">
            <path d="M104 54v12M120 50v14M136 54v12" />
            <path d="M62 92l14 5M178 92l-14 5" />
          </g>
          <ellipse cx="120" cy="132" rx="32" ry="22" fill="#FFF3D9" />
          <Face mood={mood} leftCx={94} rightCx={146} eyeCy={98} browCy={78} mouthCy={126} mouthWidth={18} />
          <ellipse cx="120" cy="120" rx="7" ry="5" fill={INK} />
        </g>
      ))}
    </svg>
  );
}

function Moru({ mood }: { readonly mood: MascotMood }) {
  const featherAngles = [-52, -26, 0, 26, 52];
  return (
    <svg viewBox="0 0 240 240" className="h-full w-full" aria-hidden="true" focusable="false">
      {wrap(mood, (
        <g>
          {/* Feather fan */}
          {featherAngles.map((angle) => (
            <g key={angle} transform={`rotate(${angle} 120 128)`}>
              <ellipse cx="120" cy="52" rx="17" ry="42" fill="#2AA198" stroke={INK} strokeWidth="3.4" />
              <ellipse cx="120" cy="34" rx="9" ry="13" fill="#2F6FD6" />
              <ellipse cx="120" cy="30" rx="4.5" ry="6.5" fill="#FFB340" />
            </g>
          ))}
          {/* Body */}
          <ellipse cx="120" cy="196" rx="58" ry="42" fill="#2F6FD6" stroke={INK} strokeWidth="5" />
          <ellipse cx="120" cy="206" rx="30" ry="24" fill="#7FB8DE" />
          <ellipse cx="72" cy="196" rx="14" ry="28" fill="#2AA198" stroke={INK} strokeWidth="4" transform="rotate(14 72 196)" />
          <ellipse cx="168" cy="196" rx="14" ry="28" fill="#2AA198" stroke={INK} strokeWidth="4" transform="rotate(-14 168 196)" />
          <ellipse cx="92" cy="232" rx="16" ry="8" fill="#FFB340" stroke={INK} strokeWidth="3.4" />
          <ellipse cx="148" cy="232" rx="16" ry="8" fill="#FFB340" stroke={INK} strokeWidth="3.4" />
          {/* Neck + head */}
          <path d="M104 168c-4-22-4-40 2-58h28c6 18 6 36 2 58Z" fill="#2F6FD6" stroke={INK} strokeWidth="4.4" strokeLinejoin="round" />
          <circle cx="120" cy="92" r="38" fill="#3B82D6" stroke={INK} strokeWidth="5" />
          {/* Crest */}
          <g stroke={INK} strokeWidth="3.4" strokeLinecap="round">
            <path d="M106 58c-4-10-10-14-16-15M120 54V38M134 58c4-10 10-14 16-15" fill="none" />
          </g>
          <circle cx="88" cy="41" r="6" fill="#FFB340" stroke={INK} strokeWidth="2.6" />
          <circle cx="120" cy="34" r="6.5" fill="#2AA198" stroke={INK} strokeWidth="2.6" />
          <circle cx="152" cy="41" r="6" fill="#FFB340" stroke={INK} strokeWidth="2.6" />
          <Face mood={mood} leftCx={104} rightCx={136} eyeCy={90} browCy={72} mouthCy={112} mouthWidth={4} />
          <path d="M112 104c5 7 11 7 16 0-3 8-5 11-8 13-3-2-5-5-8-13Z" fill="#E8832E" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
          {/* Devanagari book accessory */}
          <g transform="rotate(-10 196 200)" className="mascot-accessory">
            <rect x="174" y="180" width="44" height="36" rx="5" fill="#2AA198" stroke={INK} strokeWidth="3.4" />
            <path d="M196 180v36" stroke="#FFFFFF" strokeWidth="3" />
            <text x="196" y="205" textAnchor="middle" fontSize="20" fontWeight="800" fill="#FFFFFF">अ</text>
          </g>
        </g>
      ))}
    </svg>
  );
}

const CHARACTERS: Readonly<
  Record<SubjectMascotKind, (props: { readonly mood: MascotMood }) => React.ReactNode>
> = {
  math: GanitGajju,
  english: Polly,
  evs: Tara,
  hindi: Moru,
};

export interface SubjectMascotProps {
  readonly subject: SubjectMascotKind;
  readonly mood?: MascotMood;
  readonly className?: string;
  readonly label?: string;
}

export function SubjectMascot({
  subject,
  mood = "happy",
  className,
  label,
}: SubjectMascotProps) {
  const meta = SUBJECT_MASCOT_META[subject];
  const Character = CHARACTERS[subject];
  const ariaLabel = label ?? `${meta.description} is ${mood}`;
  return (
    <div role="img" aria-label={ariaLabel} data-mascot-mood={mood} className={`mascot mascot-${MASCOT_CSS_MOOD[mood]} ${className ?? ""}`}>
      <Character mood={mood} />
    </div>
  );
}
