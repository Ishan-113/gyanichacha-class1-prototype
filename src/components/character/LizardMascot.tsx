import type { CharacterMood } from "@/types/game";
import { cn } from "@/lib/utils";

/**
 * Lulu — the GyaniChacha lizard companion (replaceable mascot).
 *
 * One inline SVG with mood-driven eyes / mouth / arms so the game can
 * swap characters later by implementing the same `CharacterMood` API.
 * Body colours use inline fills (illustration, not theme tokens) with
 * brand purple/amber accents on the explorer scarf and badge.
 */

const BODY = "#58B368";
const BODY_DARK = "#3E8E52";
const BELLY = "#FFF3D6";
const SNOUT = "#D9F2C2";
const CREST = "#FFB340";
const SCARF = "#6C50CD";
const INK = "#24243E";

function OpenEyes({ lookUp = false }: { lookUp?: boolean }) {
  const dy = lookUp ? -4 : 0;
  return (
    <>
      <circle cx="100" cy={100 + dy} r="13" fill="#FFFFFF" />
      <circle cx="160" cy={100 + dy} r="13" fill="#FFFFFF" />
      <circle cx="102" cy={101 + dy} r="6.5" fill={INK} />
      <circle cx="162" cy={101 + dy} r="6.5" fill={INK} />
      <circle cx="104.5" cy={98.5 + dy} r="2.2" fill="#FFFFFF" />
      <circle cx="164.5" cy={98.5 + dy} r="2.2" fill="#FFFFFF" />
    </>
  );
}

function HappyEyes() {
  return (
    <>
      <path
        d="M88 102c4-8 20-8 24 0"
        fill="none"
        stroke={INK}
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M148 102c4-8 20-8 24 0"
        fill="none"
        stroke={INK}
        strokeWidth="5"
        strokeLinecap="round"
      />
    </>
  );
}

function Brows({ raised = false }: { raised?: boolean }) {
  const lift = raised ? -5 : 0;
  return (
    <g
      fill="none"
      stroke={INK}
      strokeWidth="4"
      strokeLinecap="round"
      opacity={raised ? 1 : 0.55}
    >
      <path d={`M86 ${80 + lift}c6-4 14-5 22-2`} />
      <path d={`M152 ${78 + lift}c8-3 16-2 22 2`} />
    </g>
  );
}

function Mouth({ mood }: { mood: CharacterMood }) {
  if (mood === "thinking") {
    return (
      <>
        <circle cx="130" cy="150" r="5" fill="none" stroke={INK} strokeWidth="4" />
        <g fill="#FFFFFF" stroke={INK} strokeWidth="2.6">
          <circle cx="206" cy="52" r="11" />
          <circle cx="220" cy="36" r="7" />
          <circle cx="230" cy="24" r="4.5" />
        </g>
        <g fill={INK}>
          <circle cx="201" cy="52" r="2" />
          <circle cx="209" cy="52" r="2" />
          <circle cx="217" cy="52" r="2" />
        </g>
      </>
    );
  }
  if (mood === "celebrating") {
    return (
      <>
        <path d="M104 138c6 18 46 18 52 0-8 6-44 6-52 0z" fill="#7A3B2E" />
        <path d="M116 152c8 6 20 6 28 0-4 6-24 6-28 0z" fill="#F28B82" />
      </>
    );
  }
  if (mood === "happy" || mood === "encouraging") {
    return (
      <>
        <path d="M108 140c8 12 36 12 44 0-6 16-38 16-44 0z" fill="#7A3B2E" />
        <path d="M118 150c7 5 17 5 24 0-3 5-21 5-24 0z" fill="#F28B82" />
      </>
    );
  }
  return (
    <path
      d="M112 142c10 9 26 9 36 0"
      fill="none"
      stroke={INK}
      strokeWidth="4.5"
      strokeLinecap="round"
    />
  );
}

function Arms({ mood }: { mood: CharacterMood }) {
  if (mood === "celebrating") {
    return (
      <g fill="none" stroke={BODY} strokeWidth="17" strokeLinecap="round">
        <path d="M66 168C46 152 38 134 40 116" />
        <path d="M194 168c20-16 28-34 26-52" />
      </g>
    );
  }
  if (mood === "happy") {
    return (
      <g fill="none" strokeLinecap="round">
        <path d="M66 172c-12 14-14 28-8 40" stroke={BODY} strokeWidth="17" />
        <path d="M194 170c14-18 20-34 20-52" stroke={BODY} strokeWidth="17" />
        <circle cx="214" cy="112" r="11" fill={SNOUT} stroke={BODY_DARK} strokeWidth="3" />
      </g>
    );
  }
  if (mood === "thinking") {
    return (
      <g fill="none" strokeLinecap="round">
        <path d="M66 172c-12 14-14 28-8 40" stroke={BODY} strokeWidth="17" />
        <path d="M192 170c10-8 14-18 10-28" stroke={BODY} strokeWidth="17" />
        <circle cx="200" cy="138" r="11" fill={SNOUT} stroke={BODY_DARK} strokeWidth="3" />
      </g>
    );
  }
  if (mood === "encouraging") {
    return (
      <g fill="none" strokeLinecap="round">
        <path d="M66 172c-12 14-14 28-8 40" stroke={BODY} strokeWidth="17" />
        <path d="M194 170c16-10 24-22 26-36" stroke={BODY} strokeWidth="17" />
        <circle cx="220" cy="128" r="11" fill={SNOUT} stroke={BODY_DARK} strokeWidth="3" />
        <path d="M220 106v12M214 112l6-6 6 6" stroke={CREST} strokeWidth="5" />
      </g>
    );
  }
  return (
    <g fill="none" stroke={BODY} strokeWidth="17" strokeLinecap="round">
      <path d="M66 172c-12 14-14 28-8 40" />
      <path d="M194 172c12 14 14 28 8 40" />
    </g>
  );
}

export interface LizardMascotProps {
  readonly mood: CharacterMood;
  readonly className?: string;
  readonly label?: string;
}

export function LizardMascot({ mood, className, label }: LizardMascotProps) {
  const ariaLabel = label ?? `Lulu the lizard is ${mood}`;
  const happyEyes = mood === "happy" || mood === "celebrating";

  return (
    <svg
      viewBox="0 0 260 262"
      className={cn("mascot", `mascot-${mood}`, className)}
      role="img"
      aria-label={ariaLabel}
      focusable="false"
    >
      {/* tail curl */}
      <path
        d="M196 226c34 4 52-14 46-36-5-18-26-22-38-12"
        fill="none"
        stroke={BODY_DARK}
        strokeWidth="14"
        strokeLinecap="round"
      />
      <ellipse cx="130" cy="252" rx="74" ry="8" fill={INK} opacity="0.08" />

      {/* feet */}
      <ellipse cx="84" cy="242" rx="26" ry="11" fill={BODY_DARK} />
      <ellipse cx="176" cy="242" rx="26" ry="11" fill={BODY_DARK} />

      {/* body */}
      <path
        d="M64 150c0-8 66-12 66-12s66 4 66 12c10 34 12 58 6 78-14 12-44 18-72 18s-58-6-72-18c-6-20-4-44 6-78z"
        fill={BODY}
      />
      <ellipse cx="130" cy="204" rx="42" ry="38" fill={BELLY} />

      <Arms mood={mood} />

      {/* explorer scarf */}
      <path d="M92 156c24 14 52 14 76 0l-8 26c-20 8-40 8-60 0z" fill={SCARF} />
      <path d="M150 178l16 22 10-26z" fill={SCARF} />
      <path
        d="M130 176l2.2 4.8 5.3.6-3.9 3.6 1.1 5.2-4.7-2.6-4.7 2.6 1.1-5.2-3.9-3.6 5.3-.6z"
        fill={CREST}
      />

      {/* crest spikes */}
      <g fill={CREST}>
        <path d="M96 44l10-18 8 16z" />
        <path d="M122 36l11-18 9 17z" />
        <path d="M148 40l13-15 5 19z" />
      </g>

      {/* head */}
      <ellipse cx="130" cy="104" rx="70" ry="64" fill={BODY} />
      <ellipse cx="130" cy="128" rx="44" ry="32" fill={SNOUT} />

      <Brows raised={mood === "encouraging" || mood === "thinking"} />
      {happyEyes ? (
        <HappyEyes />
      ) : mood === "thinking" ? (
        <OpenEyes lookUp />
      ) : (
        <OpenEyes />
      )}

      {/* nostrils + blush */}
      <circle cx="116" cy="132" r="3" fill={BODY_DARK} />
      <circle cx="144" cy="132" r="3" fill={BODY_DARK} />
      <ellipse cx="76" cy="124" rx="11" ry="6" fill="#F2A65A" opacity="0.45" />
      <ellipse cx="184" cy="124" rx="11" ry="6" fill="#F2A65A" opacity="0.45" />

      <Mouth mood={mood} />

      {mood === "celebrating" ? (
        <g>
          <g fill={CREST}>
            <circle cx="48" cy="52" r="5" />
            <circle cx="216" cy="66" r="5" />
            <path d="M200 30l2.4 6.4 6.4 2.4-6.4 2.4L200 48l-2.4-6.8-6.4-2.4 6.4-2.4z" />
          </g>
          <g fill={SCARF}>
            <circle cx="62" cy="84" r="4" />
            <circle cx="226" cy="102" r="4" />
          </g>
          <rect x="36" y="104" width="8" height="8" rx="2" fill="#2F7FB8" transform="rotate(24 40 108)" />
          <rect x="222" y="38" width="8" height="8" rx="2" fill="#E4572E" transform="rotate(-18 226 42)" />
        </g>
      ) : null}
    </svg>
  );
}
