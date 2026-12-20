import type { CharacterMood } from "@/types/game";
import { MascotArtwork } from "./MascotArtwork";

export type MascotMood = "idle" | "happy" | "curious" | "thinking" | "explaining" | "celebrating" | "encouraging" | "surprised";
export type SubjectMascotKind = "math" | "english" | "evs" | "hindi";
export interface SubjectMascotMeta { readonly name: string; readonly subjectLabel: string; readonly description: string; }

export const SUBJECT_MASCOT_META: Readonly<Record<SubjectMascotKind, SubjectMascotMeta>> = {
  math: { name: "Ganit Gajju", subjectLabel: "Mathematics", description: "Ganit Gajju, the clever baby elephant who loves numbers and puzzles" },
  english: { name: "Polly", subjectLabel: "English", description: "Polly, the friendly parrot who loves sounds, words and stories" },
  evs: { name: "Tara", subjectLabel: "EVS", description: "Tara, the young tiger explorer who loves nature and discovery" },
  hindi: { name: "Moru", subjectLabel: "Hindi", description: "Moru, the cheerful young peacock who loves Hindi letters, poems and stories" },
};

export function teacherListenLabel(subject?: SubjectMascotKind) {
  if (subject === "hindi") return "मोरू से सुनो";
  return subject ? "Listen to " + SUBJECT_MASCOT_META[subject].name : "Listen to the guide";
}

export function mascotMoodFromCharacterMood(mood: CharacterMood): MascotMood {
  switch (mood) {
    case "idle": return "curious";
    case "happy": return "happy";
    case "thinking": return "thinking";
    case "encouraging": return "encouraging";
    case "celebrating": return "celebrating";
  }
}

const MASCOT_CSS_MOOD: Readonly<Record<MascotMood, string>> = {
  idle: "idle", happy: "happy", curious: "idle", thinking: "thinking", explaining: "idle", celebrating: "celebrating", encouraging: "encouraging", surprised: "happy",
};
const INK = "#22304F";

function Defs({ id, a, b, c }: { id: string; a: string; b: string; c: string }) {
  return (
    <defs>
      <radialGradient id={id + "-skin"} cx="35%" cy="30%" r="75%"><stop offset="0%" stopColor={c} /><stop offset="100%" stopColor={a} /></radialGradient>
      <radialGradient id={id + "-belly"} cx="40%" cy="30%" r="75%"><stop offset="0%" stopColor="#FFFDF7" /><stop offset="100%" stopColor={b} /></radialGradient>
      <filter id={id + "-soft"} x="-5%" y="-5%" width="110%" height="125%"><feDropShadow dx="0" dy="3" stdDeviation="2.4" floodColor="#000" floodOpacity="0.12" /></filter>
    </defs>
  );
}
interface FaceProps { mood: MascotMood; leftCx: number; rightCx: number; eyeCy: number; browCy: number; mouthCy: number; mouthWidth?: number; snout?: boolean; }
function Face({ mood, leftCx, rightCx, eyeCy, browCy, mouthCy, mouthWidth = 16, snout }: FaceProps) {
  const closedHappy = mood === "happy" || mood === "celebrating";
  const pupilDx = mood === "thinking" ? 4 : mood === "explaining" ? 2 : 0;
  const pupilDy = mood === "thinking" ? -1 : 0;
  const raisedBrow = mood === "curious" || mood === "surprised";
  const oneBrow = mood === "thinking" || mood === "curious";
  const eyeR = mood === "surprised" ? 12 : 10;
  const browPath = (cx: number, lift: number) => "M" + (cx - 14) + " " + (browCy - lift) + "c8-7 20-7 28 0";
  const mid = (leftCx + rightCx) / 2;
  return (
    <g>
      <g fill="none" stroke={INK} strokeWidth="4.2" strokeLinecap="round">
        <path d={browPath(leftCx, raisedBrow ? 8 : 2)} />
        <path d={browPath(rightCx, raisedBrow && !oneBrow ? 8 : oneBrow ? -1 : 2)} />
      </g>
      {closedHappy ? (
        <g fill="none" stroke={INK} strokeWidth="4.5" strokeLinecap="round">
          <path d={"M" + (leftCx - 11) + " " + eyeCy + "c7-9 15-9 22 0"} />
          <path d={"M" + (rightCx - 11) + " " + eyeCy + "c7-9 15-9 22 0"} />
        </g>
      ) : (
        <g>
          {[leftCx, rightCx].map((cx, i) => (
            <g key={i}>
              <ellipse cx={cx} cy={eyeCy} rx={eyeR} ry={eyeR + 2.5} fill="#FFFFFF" stroke={INK} strokeWidth="3" />
              <ellipse cx={cx} cy={eyeCy + 1} rx={eyeR - 2} ry={eyeR} fill="#6EC9F0" opacity="0.18" />
              <circle cx={cx + pupilDx} cy={eyeCy + 1 + pupilDy} r="5.2" fill={INK} />
              <circle cx={cx + pupilDx + 1.8} cy={eyeCy - 1.6 + pupilDy} r="1.8" fill="#FFFFFF" />
            </g>
          ))}
        </g>
      )}
      <ellipse cx={leftCx - 24} cy={eyeCy + 18} rx="9" ry="5.5" fill="#F2A3A3" opacity="0.45" />
      <ellipse cx={rightCx + 24} cy={eyeCy + 18} rx="9" ry="5.5" fill="#F2A3A3" opacity="0.45" />
      {snout ? <ellipse cx={mid} cy={mouthCy - 10} rx="24" ry="16" fill="#FFF8EE" opacity="0.55" /> : null}
      {mood === "explaining" || mood === "celebrating" ? (
        <g>
          <ellipse cx={mid} cy={mouthCy + 4} rx={mouthWidth / 2 + 3} ry="10" fill="#7A3B2E" stroke={INK} strokeWidth="3" />
          <path d={"M" + (mid - mouthWidth / 2) + " " + (mouthCy + 1) + "c" + (mouthWidth / 4) + " 2 " + (mouthWidth * 0.75) + " 2 " + mouthWidth + " 0"} fill="#FFFFFF" />
          <ellipse cx={mid} cy={mouthCy + 9} rx={mouthWidth / 3} ry="4" fill="#E8836B" />
        </g>
      ) : mood === "surprised" ? (
        <ellipse cx={mid} cy={mouthCy + 5} rx="7" ry="9" fill="#7A3B2E" stroke={INK} strokeWidth="3" />
      ) : mood === "thinking" ? (
        <path d={"M" + (mid - 6) + " " + (mouthCy + 5) + "c4 3 10 2 14-1"} fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      ) : (
        <path d={"M" + (mid - mouthWidth / 2) + " " + (mouthCy + (mood === "encouraging" ? 1 : 0)) + "c" + (mouthWidth / 3) + " " + (mood === "encouraging" ? 10 : 8) + " " + (mouthWidth * 2 / 3) + " " + (mood === "encouraging" ? 10 : 8) + " " + mouthWidth + " 0"} fill="none" stroke={INK} strokeWidth="4.2" strokeLinecap="round" />
      )}
    </g>
  );
}
function Sparkles() {
  return <g aria-hidden="true"><path d="M24 46l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#FFD36A" /><path d="M206 38l2.5 6.5 6.5 2.5-6.5 2.5-2.5 6.5-2.5-6.5-6.5-2.5 6.5-2.5z" fill="#FFB3D1" /><circle cx="34" cy="86" r="4" fill="#7DD3FC" /><circle cx="214" cy="82" r="4" fill="#A7F3D0" /></g>;
}
function PoseBadge({ mood }: { mood: MascotMood }) {
  if (mood === "thinking") return <g aria-hidden="true"><path d="M170 168c10-10 24-8 30 2" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" /><circle cx="203" cy="172" r="4" fill={INK} /></g>;
  if (mood === "explaining") return <g aria-hidden="true"><path d="M188 156l18-18" stroke={INK} strokeWidth="5" strokeLinecap="round" /><circle cx="210" cy="134" r="5" fill="#FFD36A" stroke={INK} strokeWidth="2.5" /></g>;
  if (mood === "encouraging") return <g aria-hidden="true"><path d="M194 160c10-2 16 6 14 16-2 8-10 12-18 10" fill="none" stroke="#FFB340" strokeWidth="5" strokeLinecap="round" /><path d="M198 154v-10" stroke="#FFB340" strokeWidth="4" strokeLinecap="round" /></g>;
  return null;
}

function Frame({ mood, children }: { mood: MascotMood; children: React.ReactNode }) {
  return <svg viewBox="0 0 240 240" className="h-full w-full" role="img" aria-hidden="true" focusable="false">{children}{mood === "celebrating" ? <Sparkles /> : null}<PoseBadge mood={mood} /></svg>;
}

function GanitGajju({ mood }: { readonly mood: MascotMood }) {
  const id = "gajju";
  return (
    <Frame mood={mood}>
      <Defs id={id} a="#5DA9D6" b="#DFF3FF" c="#A9D9F5" />
      <g filter={"url(#" + id + "-soft)"}>
        <path d="M58 196c-14 4-20 14-16 26" fill="none" stroke="#5DA9D6" strokeWidth="9" strokeLinecap="round" />
        <ellipse cx="46" cy="104" rx="28" ry="38" fill={"url(#" + id + "-skin)"} stroke={INK} strokeWidth="4.5" />
        <ellipse cx="46" cy="108" rx="16" ry="24" fill="#F4BC8C" />
        <ellipse cx="194" cy="104" rx="28" ry="38" fill={"url(#" + id + "-skin)"} stroke={INK} strokeWidth="4.5" />
        <ellipse cx="194" cy="108" rx="16" ry="24" fill="#F4BC8C" />
        <ellipse cx="120" cy="202" rx="66" ry="40" fill={"url(#" + id + "-skin)"} stroke={INK} strokeWidth="5" />
        <ellipse cx="120" cy="212" rx="36" ry="24" fill={"url(#" + id + "-belly)"} />
        <ellipse cx="78" cy="234" rx="20" ry="10" fill="#6BB6DF" stroke={INK} strokeWidth="4" />
        <ellipse cx="162" cy="234" rx="20" ry="10" fill="#6BB6DF" stroke={INK} strokeWidth="4" />
        <ellipse cx="120" cy="102" rx="68" ry="60" fill={"url(#" + id + "-skin)"} stroke={INK} strokeWidth="5" />
        <path d="M96 50c8-10 20-12 30-6M126 46c8-8 20-6 26 2" fill="none" stroke="#2F6F98" strokeWidth="4" strokeLinecap="round" />
        <path d="M96 142c-2 10-8 16-14 18 8 2 14-3 17-10Z" fill="#FFFFFF" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
        <path d="M144 142c2 10 8 16 14 18-8 2-14-3-17-10Z" fill="#FFFFFF" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
        <g className="mascot-accessory">
          <circle cx="182" cy="184" r="22" fill="#FFB340" stroke={INK} strokeWidth="3.4" />
          <circle cx="182" cy="184" r="16" fill="none" stroke="#FFD98A" strokeWidth="2" />
          <text x="182" y="190" textAnchor="middle" fontSize="14" fontWeight="800" fill={INK}>123</text>
        </g>
        <Face mood={mood} leftCx={94} rightCx={146} eyeCy={96} browCy={74} mouthCy={148} mouthWidth={20} snout />
        <path d="M120 118c0 18-2 30 4 42 4 8 14 10 20 5" fill="none" stroke="#6BB6DF" strokeWidth="18" strokeLinecap="round" />
        <path d="M120 118c0 18-2 30 4 42 4 8 14 10 20 5" fill="none" stroke="#3E86AE" strokeWidth="2.4" strokeLinecap="round" opacity="0.45" />
        <path d="M138 156c2 2 4 2 6 0" fill="none" stroke="#3E86AE" strokeWidth="2.5" strokeLinecap="round" />
      </g>
    </Frame>
  );
}

function Polly({ mood }: { readonly mood: MascotMood }) {
  const id = "polly";
  return (
    <Frame mood={mood}>
      <Defs id={id} a="#58B368" b="#E9FBE2" c="#A8E0A8" />
      <g filter={"url(#" + id + "-soft)"}>
        <rect x="52" y="160" width="18" height="62" rx="9" fill="#2AA198" stroke={INK} strokeWidth="3.6" transform="rotate(16 61 190)" />
        <rect x="72" y="166" width="18" height="62" rx="9" fill="#F2C14E" stroke={INK} strokeWidth="3.6" transform="rotate(6 81 196)" />
        <rect x="92" y="168" width="16" height="56" rx="8" fill="#4FAF6A" stroke={INK} strokeWidth="3.2" transform="rotate(-2 100 196)" />
        <ellipse cx="118" cy="158" rx="58" ry="66" fill={"url(#" + id + "-skin)"} stroke={INK} strokeWidth="5" />
        <ellipse cx="118" cy="172" rx="34" ry="44" fill={"url(#" + id + "-belly)"} />
        <ellipse cx="64" cy="158" rx="16" ry="36" fill="#2AA198" stroke={INK} strokeWidth="4" transform="rotate(12 64 158)" />
        <ellipse cx="174" cy="158" rx="16" ry="36" fill="#F08A3A" stroke={INK} strokeWidth="4" transform="rotate(-12 174 158)" />
        <circle cx="120" cy="82" r="52" fill={"url(#" + id + "-skin)"} stroke={INK} strokeWidth="5" />
        <path d="M104 36c-4-10 2-18 10-20M122 32c0-11 8-16 14-14M140 38c5-9 13-10 17-5" fill="none" stroke="#2AA198" strokeWidth="6" strokeLinecap="round" />
        <ellipse cx="80" cy="86" rx="15" ry="18" fill="#FFFFFF" opacity="0.85" />
        <ellipse cx="160" cy="86" rx="15" ry="18" fill="#FFFFFF" opacity="0.85" />
        <Face mood={mood} leftCx={96} rightCx={144} eyeCy={82} browCy={60} mouthCy={112} mouthWidth={4} />
        <path d="M108 104c6 10 18 10 24 0-4 12-8 18-12 22-4-4-8-10-12-22Z" fill="#F08A3A" stroke={INK} strokeWidth="3.4" strokeLinejoin="round" />
        <path d="M112 111h16" stroke="#D96A1E" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M96 220v10M88 232h16M138 220v10M130 232h16" stroke="#E8832E" strokeWidth="5" strokeLinecap="round" />
        <g transform="rotate(10 188 196)" className="mascot-accessory">
          <rect x="164" y="174" width="46" height="36" rx="6" fill="#2F7FB8" stroke={INK} strokeWidth="3.4" />
          <path d="M187 174v36" stroke="#FFFFFF" strokeWidth="3" />
          <text x="187" y="199" textAnchor="middle" fontSize="20" fontWeight="800" fill="#FFFFFF">A</text>
        </g>
      </g>
    </Frame>
  );
}

function Tara({ mood }: { readonly mood: MascotMood }) {
  const id = "tara";
  return (
    <Frame mood={mood}>
      <Defs id={id} a="#F29B4A" b="#FFF3D9" c="#FFC98A" />
      <g filter={"url(#" + id + "-soft)"}>
        <path d="M60 200c-16 2-26 12-24 26" fill="none" stroke="#F29B4A" strokeWidth="10" strokeLinecap="round" />
        <path d="M44 216l8 4M40 206l8 2" stroke="#8A4B2A" strokeWidth="4" strokeLinecap="round" />
        <g className="mascot-accessory">
          <rect x="176" y="150" width="42" height="54" rx="12" fill="#3E8E52" stroke={INK} strokeWidth="4" />
          <rect x="186" y="168" width="22" height="18" rx="5" fill="#2F6B3E" stroke={INK} strokeWidth="2.6" />
          <path d="M186 150c0-10 8-16 16-16s16 6 16 16" fill="none" stroke="#7A5A3A" strokeWidth="4" />
          <ellipse cx="196" cy="144" rx="14" ry="8" fill="#58B368" stroke={INK} strokeWidth="2.6" transform="rotate(-24 196 144)" />
        </g>
        <ellipse cx="116" cy="202" rx="64" ry="40" fill={"url(#" + id + "-skin)"} stroke={INK} strokeWidth="5" />
        <ellipse cx="116" cy="212" rx="34" ry="24" fill={"url(#" + id + "-belly)"} />
        <path d="M70 196l14 4M164 196l-14 4" stroke="#8A4B2A" strokeWidth="4.4" strokeLinecap="round" />
        <ellipse cx="78" cy="234" rx="19" ry="9" fill="#F3A95E" stroke={INK} strokeWidth="4" />
        <ellipse cx="154" cy="234" rx="19" ry="9" fill="#F3A95E" stroke={INK} strokeWidth="4" />
        <circle cx="66" cy="52" r="18" fill={"url(#" + id + "-skin)"} stroke={INK} strokeWidth="4.4" />
        <circle cx="66" cy="54" r="9" fill="#F4BC8C" />
        <circle cx="174" cy="52" r="18" fill={"url(#" + id + "-skin)"} stroke={INK} strokeWidth="4.4" />
        <circle cx="174" cy="54" r="9" fill="#F4BC8C" />
        <ellipse cx="120" cy="104" rx="68" ry="60" fill={"url(#" + id + "-skin)"} stroke={INK} strokeWidth="5" />
        <g stroke="#8A4B2A" strokeWidth="4.4" strokeLinecap="round">
          <path d="M104 54v12M120 50v14M136 54v12" />
          <path d="M62 92l14 5M178 92l-14 5M64 112l14-2M176 112l-14-2" />
        </g>
        <ellipse cx="120" cy="132" rx="32" ry="22" fill="#FFF3D9" />
        <Face mood={mood} leftCx={94} rightCx={146} eyeCy={98} browCy={76} mouthCy={126} mouthWidth={18} snout />
        <ellipse cx="120" cy="120" rx="7" ry="5" fill={INK} />
        <path d="M120 125v10" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      </g>
    </Frame>
  );
}

function Moru({ mood }: { readonly mood: MascotMood }) {
  const id = "moru";
  const featherAngles = [-52, -26, 0, 26, 52];
  return (
    <Frame mood={mood}>
      <Defs id={id} a="#2F6FD6" b="#DFF3FF" c="#84B5FF" />
      <g filter={"url(#" + id + "-soft)"}>
        {featherAngles.map((angle) => (
          <g key={angle} transform={"rotate(" + angle + " 120 128)"}>
            <ellipse cx="120" cy="52" rx="17" ry="42" fill="#2AA198" stroke={INK} strokeWidth="3.4" />
            <ellipse cx="120" cy="34" rx="9" ry="13" fill="#2F6FD6" />
            <ellipse cx="120" cy="30" rx="4.5" ry="6.5" fill="#FFB340" />
          </g>
        ))}
        <ellipse cx="120" cy="196" rx="60" ry="44" fill={"url(#" + id + "-skin)"} stroke={INK} strokeWidth="5" />
        <ellipse cx="120" cy="206" rx="32" ry="26" fill={"url(#" + id + "-belly)"} />
        <ellipse cx="72" cy="196" rx="14" ry="28" fill="#2AA198" stroke={INK} strokeWidth="4" transform="rotate(14 72 196)" />
        <ellipse cx="168" cy="196" rx="14" ry="28" fill="#2AA198" stroke={INK} strokeWidth="4" transform="rotate(-14 168 196)" />
        <ellipse cx="92" cy="232" rx="16" ry="8" fill="#FFB340" stroke={INK} strokeWidth="3.4" />
        <ellipse cx="148" cy="232" rx="16" ry="8" fill="#FFB340" stroke={INK} strokeWidth="3.4" />
        <path d="M104 168c-4-22-4-40 2-58h28c6 18 6 36 2 58Z" fill={"url(#" + id + "-skin)"} stroke={INK} strokeWidth="4.4" strokeLinejoin="round" />
        <circle cx="120" cy="92" r="40" fill={"url(#" + id + "-skin)"} stroke={INK} strokeWidth="5" />
        <g stroke={INK} strokeWidth="3.4" strokeLinecap="round" fill="none"><path d="M106 58c-4-10-10-14-16-15M120 54V38M134 58c4-10 10-14 16-15" /></g>
        <circle cx="88" cy="41" r="6" fill="#FFB340" stroke={INK} strokeWidth="2.6" />
        <circle cx="120" cy="34" r="6.5" fill="#2AA198" stroke={INK} strokeWidth="2.6" />
        <circle cx="152" cy="41" r="6" fill="#FFB340" stroke={INK} strokeWidth="2.6" />
        <Face mood={mood} leftCx={104} rightCx={136} eyeCy={90} browCy={70} mouthCy={112} mouthWidth={4} />
        <path d="M112 104c5 7 11 7 16 0-3 8-5 11-8 13-3-2-5-5-8-13Z" fill="#F08A3A" stroke={INK} strokeWidth="3" />
        <g transform="rotate(-10 196 200)" className="mascot-accessory">
          <rect x="172" y="178" width="46" height="38" rx="6" fill="#2AA198" stroke={INK} strokeWidth="3.4" />
          <path d="M195 178v38" stroke="#FFFFFF" strokeWidth="3" />
          <text x="195" y="204" textAnchor="middle" fontSize="20" fontWeight="800" fill="#FFFFFF">अ</text>
        </g>
      </g>
    </Frame>
  );
}

const CHARACTERS: Readonly<Record<SubjectMascotKind, (props: { readonly mood: MascotMood }) => React.ReactNode>> = {
  math: GanitGajju, english: Polly, evs: Tara, hindi: Moru,
};

export interface SubjectMascotProps { readonly subject: SubjectMascotKind; readonly mood?: MascotMood; readonly className?: string; readonly label?: string; }

export function SubjectMascot({ subject, mood = "happy", className, label }: SubjectMascotProps) {
  const meta = SUBJECT_MASCOT_META[subject];
  const Character = CHARACTERS[subject];
  const ariaLabel = label ?? meta.description + " is " + mood;
  return (
    <div role="img" aria-label={ariaLabel} data-mascot-mood={mood} className={"mascot mascot-" + MASCOT_CSS_MOOD[mood] + " " + (className ?? "size-24")}>
      <MascotArtwork character={subject} mood={mood} fallback={<Character mood={mood} />} />
    </div>
  );
}
