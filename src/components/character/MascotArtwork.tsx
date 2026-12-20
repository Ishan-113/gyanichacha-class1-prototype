"use client";

import { useState, type ReactNode } from "react";

type MascotId = "chacha" | "math" | "english" | "evs" | "hindi";
type PoseMood = "idle" | "happy" | "curious" | "thinking" | "explaining" | "celebrating" | "encouraging" | "surprised";

const ROOT = "/assets/mascots/";
const SUBJECT_COLUMNS = { english: 0, evs: 1, hindi: 2 } as const;

export function MascotArtwork({
  character,
  mood,
  fallback,
}: {
  readonly character: MascotId;
  readonly mood: PoseMood;
  readonly fallback: ReactNode;
}) {
  const [failed, setFailed] = useState(false);
  const guidePair = character === "chacha" || character === "math";
  const needsEncouragement = mood === "encouraging" || mood === "celebrating";
  const curious = mood === "thinking" || mood === "curious" || mood === "explaining" || mood === "surprised";
  const column = guidePair ? (needsEncouragement ? 2 : curious ? 1 : 0) : SUBJECT_COLUMNS[character];
  const row = guidePair ? (character === "math" ? 1 : 0) : (curious || needsEncouragement ? 1 : 0);
  const src = ROOT + (guidePair ? "guide-pair.webp" : "subject-friends.webp");

  if (failed) return <span aria-hidden="true" className="block size-full">{fallback}</span>;

  return (
    <span
      aria-hidden="true"
      data-mascot-art={character}
      data-mascot-frame={column + ":" + row}
      className="relative block size-full overflow-hidden rounded-[22%]"
    >
      {/* The shared, pre-optimized 3 × 2 sprite is positioned as one image. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt=""
        draggable={false}
        decoding="async"
        onError={() => setFailed(true)}
        className="pointer-events-none absolute max-w-none select-none"
        style={{ width: "300%", height: "200%", left: -100 * column + "%", top: -100 * row + "%" }}
      />
    </span>
  );
}
