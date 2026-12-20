import type { CharacterMood } from "@/types/game";
import { cn } from "@/lib/utils";
import { MascotArtwork } from "./MascotArtwork";

/**
 * GyaniChacha — the guide character, redrawn as a consistent inline SVG
 * from the Mascot Character Identity Lock (official reference):
 * salt-and-pepper swept-back hair, thick curled moustache, rectangular
 * navy spectacles, cream kurta, navy Nehru waistcoat. Identity, face,
 * proportions and clothing never change — only expression, gesture and
 * pose vary by mood. Premium flat 2D vector style, navy/gold/cream.
 */

const INK = "#22304F";
const SKIN = "#F4BC8C";
const SKIN_SHADOW = "#E8A878";
const KURTA = "#FFF3D9";
const WAISTCOAT = "#26305C";
const HAIR = "#3B4157";
const HAIR_GREY = "#CBD0DC";
const MOUSTACHE = "#342B33";
const GOLD = "#FFB340";

function Brows({ mood }: { mood: CharacterMood }) {
  const raised = mood === "encouraging" || mood === "celebrating";
  const lift = raised ? -6 : 0;
  const thinking = mood === "thinking";
  return (
    <g fill="none" stroke="#2B2B3D" strokeWidth="7" strokeLinecap="round">
      <path d={`M84 ${106 + lift}c12-8 32-8 44-2`} />
      <path d={`M152 ${104 + (thinking ? -8 : lift)}c12-6 32-6 44 2`} />
    </g>
  );
}

function Eyes({ mood }: { mood: CharacterMood }) {
  if (mood === "happy" || mood === "celebrating") {
    return (
      <g fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round">
        <path d="M95 140c5-9 19-9 24 0" />
        <path d="M161 140c5-9 19-9 24 0" />
      </g>
    );
  }
  const dx = mood === "thinking" ? 3 : 0;
  const dy = mood === "thinking" ? -3 : 0;
  return (
    <g>
      <circle cx={107 + dx} cy={136 + dy} r="6" fill={INK} />
      <circle cx={173 + dx} cy={136 + dy} r="6" fill={INK} />
      <circle cx={109 + dx} cy={133 + dy} r="2.1" fill="#FFFFFF" />
      <circle cx={175 + dx} cy={133 + dy} r="2.1" fill="#FFFFFF" />
    </g>
  );
}

function Mouth({ mood }: { mood: CharacterMood }) {
  if (mood === "celebrating") {
    return (
      <g>
        <path
          d="M118 200c6 24 38 24 44 0-12 8-32 8-44 0z"
          fill="#7A3B2E"
          stroke={INK}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path d="M127 204c10 5 20 5 30 0l-2 7c-9 3-17 3-26 0z" fill="#FFFFFF" />
        <path d="M132 218c7-6 15-6 22 0-6 4-16 4-22 0z" fill="#E88B7D" />
      </g>
    );
  }
  if (mood === "happy" || mood === "encouraging") {
    return (
      <g>
        <path
          d="M122 202c6 18 30 18 36 0-9 7-27 7-36 0z"
          fill="#7A3B2E"
          stroke={INK}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path d="M133 214c5-4 11-4 16 0-4 3-12 3-16 0z" fill="#E88B7D" />
      </g>
    );
  }
  if (mood === "thinking") {
    return (
      <path
        d="M130 211c6 3 14 3 20 0"
        fill="none"
        stroke={INK}
        strokeWidth="4"
        strokeLinecap="round"
      />
    );
  }
  return (
    <path
      d="M124 206c8 8 24 8 32 0"
      fill="none"
      stroke={INK}
      strokeWidth="4.5"
      strokeLinecap="round"
    />
  );
}

function Sleeve({ d }: { d: string }) {
  return (
    <>
      <path d={d} fill="none" stroke={INK} strokeWidth="31" strokeLinecap="round" />
      <path d={d} fill="none" stroke={KURTA} strokeWidth="22" strokeLinecap="round" />
    </>
  );
}

function Hand({ cx, cy, r = 15 }: { cx: number; cy: number; r?: number }) {
  return <circle cx={cx} cy={cy} r={r} fill={SKIN} stroke={INK} strokeWidth="4" />;
}

function Arms({ mood }: { mood: CharacterMood }) {
  if (mood === "celebrating") {
    return (
      <g>
        <Sleeve d="M68 258C52 232 44 204 42 174" />
        <Sleeve d="M212 258c16-26 24-54 26-84" />
        <Hand cx={40} cy={156} />
        <Hand cx={240} cy={156} />
      </g>
    );
  }
  if (mood === "happy") {
    return (
      <g>
        <Sleeve d="M64 266c-14 18-20 34-20 52" />
        <Sleeve d="M212 258c20-28 32-58 34-90" />
        <Hand cx={247} cy={150} r={17} />
      </g>
    );
  }
  if (mood === "thinking") {
    return (
      <g>
        <Sleeve d="M64 266c-14 18-20 34-20 52" />
        <Sleeve d="M210 262c-8-18-18-30-30-38" />
        <Hand cx={173} cy={219} />
      </g>
    );
  }
  if (mood === "encouraging") {
    return (
      <g>
        <Sleeve d="M64 266c-14 18-20 34-20 52" />
        <Sleeve d="M212 260c16-16 26-32 28-52" />
        <rect x="228" y="178" width="27" height="33" rx="10" fill={SKIN} stroke={INK} strokeWidth="4" />
        <rect x="252" y="156" width="12" height="27" rx="6" fill={SKIN} stroke={INK} strokeWidth="4" />
      </g>
    );
  }
  return (
    <g>
      <Sleeve d="M64 266c-14 18-20 34-20 52" />
      <Sleeve d="M216 266c14 18 20 34 20 52" />
      <Hand cx={43} cy={318} />
      <Hand cx={237} cy={318} />
    </g>
  );
}

export interface ChachaMascotProps {
  readonly mood: CharacterMood;
  readonly className?: string;
  readonly label?: string;
}

export function ChachaMascot({ mood, className, label }: ChachaMascotProps) {
  return (
    <div role="img" aria-label={label ?? "GyaniChacha is " + mood} data-mascot-mood={mood}
      className={cn("mascot", "mascot-" + mood, className ?? "size-24")}
    >
      <MascotArtwork character="chacha" mood={mood} fallback={<ChachaVector mood={mood} />} />
    </div>
  );
}

function ChachaVector({ mood }: Pick<ChachaMascotProps, "mood">) {
  return (
    <svg
      viewBox="0 0 280 320"
      className="size-full"
      aria-hidden="true"
      focusable="false"
    >
      {mood === "celebrating" ? (
        <g>
          <circle cx="34" cy="68" r="5" fill={GOLD} />
          <circle cx="248" cy="60" r="5" fill={WAISTCOAT} />
          <path d="M222 30l2.6 7 7 2.6-7 2.6-2.6 7-2.6-7-7-2.6 7-2.6z" fill={GOLD} />
          <path d="M52 34l2 5.4 5.4 2-5.4 2L52 49l-2-5.6-5.4-2 5.4-2z" fill={WAISTCOAT} />
        </g>
      ) : null}

      {/* voluminous salt-and-pepper hair, behind face */}
      <path
        d="M140 26c-50 0-84 32-88 84-2 24 3 44 10 58 6-34 14-56 30-72 14-10 32-14 52-14s38 4 52 14c16 16 24 38 30 72 7-14 12-34 10-58C224 58 190 26 140 26Z"
        fill={HAIR}
        stroke={INK}
        strokeWidth="5"
        strokeLinejoin="round"
      />

      {/* salt-and-pepper strands (behind face so only hair shows them) */}
      <g fill="none" stroke={HAIR_GREY} strokeWidth="5" strokeLinecap="round">
        <path d="M84 64c21-18 51-24 78-18" />
        <path d="M76 94c16-26 42-36 70-34" />
        <path d="M196 64c-21-18-51-24-78-18" />
        <path d="M204 94c-16-26-42-36-70-34" />
      </g>

      {/* ears */}
      <ellipse cx="64" cy="150" rx="13" ry="19" fill={SKIN} stroke={INK} strokeWidth="4" />
      <ellipse cx="216" cy="150" rx="13" ry="19" fill={SKIN} stroke={INK} strokeWidth="4" />

      {/* neck + kurta torso */}
      <rect x="121" y="198" width="38" height="36" fill={SKIN_SHADOW} stroke={INK} strokeWidth="4" />
      <path
        d="M52 320c4-48 20-80 52-92 18-7 54-7 72 0 32 12 48 44 52 92Z"
        fill={KURTA}
        stroke={INK}
        strokeWidth="5"
        strokeLinejoin="round"
      />
      {/* navy Nehru waistcoat panels */}
      <path
        d="M104 228c-16 10-28 40-30 92h54c-4-32-10-65-24-92Z"
        fill={WAISTCOAT}
        stroke={INK}
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <path
        d="M176 228c16 10 28 40 30 92h-54c4-32 10-65 24-92Z"
        fill={WAISTCOAT}
        stroke={INK}
        strokeWidth="5"
        strokeLinejoin="round"
      />
      {/* mandarin collar + placket buttons */}
      <path
        d="M118 224c12 10 32 10 44 0l-4 15c-12 7-24 7-36 0Z"
        fill={WAISTCOAT}
        stroke={INK}
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path d="M140 242v78" stroke={INK} strokeWidth="3" />
      <circle cx="140" cy="262" r="4" fill={GOLD} stroke={INK} strokeWidth="2" />
      <circle cx="140" cy="284" r="4" fill={GOLD} stroke={INK} strokeWidth="2" />
      <circle cx="140" cy="306" r="4" fill={GOLD} stroke={INK} strokeWidth="2" />
      {/* gold pen in pocket */}
      <rect x="176" y="254" width="7" height="22" rx="3" fill={GOLD} stroke={INK} strokeWidth="2" transform="rotate(18 179 265)" />

      {/* arms/gestures above torso sides */}
      <Arms mood={mood} />

      {/* face */}
      <path
        d="M140 50c-42 0-70 32-70 82 0 44 26 84 70 86 44-2 70-42 70-86 0-50-28-82-70-82Z"
        fill={SKIN}
        stroke={INK}
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <ellipse cx="88" cy="174" rx="10" ry="6" fill="#E8836B" opacity="0.35" />
      <ellipse cx="192" cy="174" rx="10" ry="6" fill="#E8836B" opacity="0.35" />

      <Brows mood={mood} />

      {/* rectangular navy spectacles */}
      <g fill="rgba(255,255,255,0.16)" stroke={INK} strokeWidth="6">
        <rect x="82" y="116" width="50" height="38" rx="9" />
        <rect x="148" y="116" width="50" height="38" rx="9" />
      </g>
      <path d="M132 130c4-4 12-4 16 0" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" />
      <path d="M82 128L72 125M198 128l10-3" stroke={INK} strokeWidth="6" strokeLinecap="round" />

      <Eyes mood={mood} />

      <path
        d="M141 148c-3 14-7 22-1 26 5 3 11 1 12-3"
        fill="none"
        stroke="#CE8654"
        strokeWidth="4"
        strokeLinecap="round"
      />

      {/* signature thick curled moustache */}
      <g fill={MOUSTACHE} stroke={INK} strokeWidth="3" strokeLinejoin="round">
        <path d="M140 180C128 171 108 170 95 177c-12 6-15 16-6 22 10 6 26 2 39-5 6-3 18-3 24 0 13 7 29 11 39 5 9-6 6-16-6-22-13-7-33-6-45 3Z" />
        <circle cx="88" cy="197" r="6" />
        <circle cx="192" cy="197" r="6" />
      </g>

      <Mouth mood={mood} />
    </svg>
  );
}
