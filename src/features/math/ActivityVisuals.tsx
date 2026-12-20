"use client";

import { useMemo, useState } from "react";
import type {
  ActivityVisual,
  ActivityVisualCollectSet,
  ActivityVisualCompare,
  ActivityVisualExperiment,
  ActivityVisualFindScene,
  ActivityVisualMemoryMatch,
  ActivityVisualPattern,
  ActivityVisualTenFrame,
  ActivityVisualJoin,
  ActivityVisualLetterChoice,
  ActivityVisualLetterForms,
  ActivityVisualLetterMatch,
  ActivityVisualPictureChoice,
  ActivityVisualPictureMatch,
  ActivityVisualSentenceBuild,
  ActivityVisualSequenceSteps,
  ActivityVisualShapes,
  ActivityVisualSortingBins,
  ActivityVisualStoryScene,
  ActivityVisualTakeAway,
  ActivityVisualWordBuild,
  PictureKind,
  ShapeKind,
} from "@/types/game";
import { cn } from "@/lib/utils";
import { answerForPatternVisual, answerForShapesVisual } from "./operations";
import {
  bothGroupsComplete,
  countingComplete,
} from "./visualCompletion";

/** Countable illustrations. Tapping an object stamps its counting number. */

function AppleGlyph() {
  return (
    <svg viewBox="0 0 64 64" className="size-11 sm:size-14" aria-hidden="true" focusable="false">
      <path d="M32 14c2-5 6-8 12-8-1 6-4 10-9 11" fill="#3E8E52" />
      <path d="M32 16c-2-4-6-6-10-5" fill="none" stroke="#6B4A2F" strokeWidth="3" strokeLinecap="round" />
      <path
        d="M17 28c-3 10 2 24 15 26 4 1 8-1 10 0 6 2 12-3 11-11 0-2 1-4 2-6 3-8-1-17-9-19-5-1-9 2-14 2s-8-4-15-3z"
        fill="#E4572E"
      />
      <ellipse cx="24" cy="34" rx="4" ry="7" fill="#FFFFFF" opacity="0.45" transform="rotate(-14 24 34)" />
    </svg>
  );
}

function StarGlyph() {
  return (
    <svg viewBox="0 0 64 64" className="size-11 sm:size-14" aria-hidden="true" focusable="false">
      <path
        d="M32 6l7.6 15.9 17.4 2.3-12.7 12.1 3.2 17.2L32 45.4l-15.5 8.1 3.2-17.2L7 24.2l17.4-2.3z"
        fill="#FFB340"
        stroke="#D98A00"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <circle cx="27" cy="32" r="2.4" fill="#24243E" />
      <circle cx="37" cy="32" r="2.4" fill="#24243E" />
      <path d="M27 38c3 3 7 3 10 0" fill="none" stroke="#24243E" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Split text into grapheme clusters so Devanagari मात्रा signs and
 * conjuncts stay attached to their base letter in built-word slots
 * (e.g. किताब -> कि, ता, ब — never क, ि, त, ा, ब).
 */
function graphemes(text: string): string[] {
  type SegmenterCtor = new (
    locale: string,
    options: { readonly granularity: string },
  ) => { segment: (input: string) => Iterable<{ readonly segment: string }> };
  const SegmenterCtor = (
    Intl as unknown as { readonly Segmenter?: SegmenterCtor }
  ).Segmenter;
  if (SegmenterCtor) {
    try {
      const segmenter = new SegmenterCtor("hi", { granularity: "grapheme" });
      return [...segmenter.segment(text)].map((part) => part.segment);
    } catch {
      /* fall through to code-point split */
    }
  }
  return Array.from(text);
}

const SHAPE_FILLS: Readonly<Record<ShapeKind, string>> = {
  circle: "#E4572E",
  square: "#2F7FB8",
  triangle: "#3E8E52",
  rectangle: "#6C50CD",
};

/** Large plain shape glyph — identified by looking, no text label drawn. */
function ShapeGlyph({ shape }: { readonly shape: ShapeKind }) {
  const fill = SHAPE_FILLS[shape];
  return (
    <svg viewBox="0 0 64 64" className="size-11 sm:size-14" aria-hidden="true" focusable="false">
      {shape === "circle" ? (
        <circle cx="32" cy="32" r="20" fill={fill} />
      ) : shape === "square" ? (
        <rect x="12" y="12" width="40" height="40" rx="5" fill={fill} />
      ) : shape === "triangle" ? (
        <path d="M32 10 L58 54 L6 54 Z" fill={fill} strokeLinejoin="round" />
      ) : (
        <rect x="7" y="18" width="50" height="28" rx="5" fill={fill} />
      )}
    </svg>
  );
}

function ObjectGlyph({ objectKind }: { readonly objectKind: "apple" | "star" }) {
  return objectKind === "apple" ? <AppleGlyph /> : <StarGlyph />;
}

/** Familiar-object picture glyphs for English choice/story visuals. */
function PictureGlyph({ kind }: { readonly kind: PictureKind }) {
  if (kind === "apple") return <AppleGlyph />;
  if (kind === "star") return <StarGlyph />;
  const cls = "size-14 sm:size-16";
  const ink = "#22304F";
  switch (kind) {
    case "sun":
      return (
        <svg viewBox="0 0 64 64" className={cls} aria-hidden="true" focusable="false">
          <g stroke="#D98A00" strokeWidth="4" strokeLinecap="round">
            <path d="M32 6v8M32 50v8M6 32h8M50 32h8M14 14l5 5M45 45l5 5M50 14l-5 5M19 45l-5 5" />
          </g>
          <circle cx="32" cy="32" r="14" fill="#FFB340" stroke="#D98A00" strokeWidth="3" />
        </svg>
      );
    case "moon":
      return (
        <svg viewBox="0 0 64 64" className={cls} aria-hidden="true" focusable="false">
          <path d="M44 8a24 24 0 1 0 12 36A19 19 0 0 1 44 8Z" fill="#F2C14E" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
        </svg>
      );
    case "cat":
      return (
        <svg viewBox="0 0 64 64" className={cls} aria-hidden="true" focusable="false">
          <path d="M16 22L14 8l12 7M48 22l2-14-12 7" fill="#E89B4A" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
          <circle cx="32" cy="36" r="20" fill="#F4BC8C" stroke={ink} strokeWidth="3" />
          <circle cx="25" cy="34" r="2.6" fill={ink} />
          <circle cx="39" cy="34" r="2.6" fill={ink} />
          <path d="M28 44c2 2 6 2 8 0M14 40l-6-2M14 46l-6 2M50 40l6-2M50 46l6 2" fill="none" stroke={ink} strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case "dog":
      return (
        <svg viewBox="0 0 64 64" className={cls} aria-hidden="true" focusable="false">
          <ellipse cx="14" cy="32" rx="7" ry="14" fill="#8A6642" stroke={ink} strokeWidth="3" />
          <ellipse cx="50" cy="32" rx="7" ry="14" fill="#8A6642" stroke={ink} strokeWidth="3" />
          <circle cx="32" cy="34" r="20" fill="#C99B6A" stroke={ink} strokeWidth="3" />
          <circle cx="25" cy="32" r="2.6" fill={ink} />
          <circle cx="39" cy="32" r="2.6" fill={ink} />
          <ellipse cx="32" cy="42" rx="6" ry="4.5" fill="#FFF3D9" stroke={ink} strokeWidth="2.4" />
          <circle cx="32" cy="40" r="2.4" fill={ink} />
        </svg>
      );
    case "bird":
      return (
        <svg viewBox="0 0 64 64" className={cls} aria-hidden="true" focusable="false">
          <ellipse cx="30" cy="38" rx="18" ry="14" fill="#2F7FB8" stroke={ink} strokeWidth="3" />
          <circle cx="44" cy="24" r="10" fill="#5DA9D6" stroke={ink} strokeWidth="3" />
          <path d="M54 24l8 3-8 4Z" fill="#FFB340" stroke={ink} strokeWidth="2.4" strokeLinejoin="round" />
          <circle cx="46" cy="22" r="2.2" fill={ink} />
          <ellipse cx="28" cy="38" rx="9" ry="6" fill="#8FC3E4" stroke={ink} strokeWidth="2.4" />
          <path d="M14 44l-8 6M18 48l-5 7" stroke={ink} strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );
    case "fish":
      return (
        <svg viewBox="0 0 64 64" className={cls} aria-hidden="true" focusable="false">
          <path d="M48 32L60 20v24Z" fill="#E4572E" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
          <ellipse cx="28" cy="32" rx="22" ry="14" fill="#FF8A5C" stroke={ink} strokeWidth="3" />
          <circle cx="18" cy="29" r="2.6" fill={ink} />
          <path d="M10 36c3 2 6 2 9 0" fill="none" stroke={ink} strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case "tree":
      return (
        <svg viewBox="0 0 64 64" className={cls} aria-hidden="true" focusable="false">
          <rect x="28" y="38" width="8" height="18" fill="#8A6642" stroke={ink} strokeWidth="2.6" />
          <circle cx="32" cy="24" r="16" fill="#58B368" stroke={ink} strokeWidth="3" />
          <circle cx="20" cy="34" r="9" fill="#58B368" stroke={ink} strokeWidth="2.6" />
          <circle cx="44" cy="34" r="9" fill="#58B368" stroke={ink} strokeWidth="2.6" />
        </svg>
      );
    case "flower":
      return (
        <svg viewBox="0 0 64 64" className={cls} aria-hidden="true" focusable="false">
          <path d="M32 36v20" stroke="#3E8E52" strokeWidth="4" strokeLinecap="round" />
          <g fill="#E86A92" stroke={ink} strokeWidth="2.4">
            <circle cx="32" cy="16" r="8" /><circle cx="44" cy="24" r="8" /><circle cx="20" cy="24" r="8" /><circle cx="40" cy="34" r="8" /><circle cx="24" cy="34" r="8" />
          </g>
          <circle cx="32" cy="26" r="7" fill="#FFB340" stroke={ink} strokeWidth="2.4" />
        </svg>
      );
    case "house":
      return (
        <svg viewBox="0 0 64 64" className={cls} aria-hidden="true" focusable="false">
          <rect x="14" y="30" width="36" height="26" fill="#FFF3D9" stroke={ink} strokeWidth="3" />
          <path d="M8 32L32 12l24 20Z" fill="#E4572E" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
          <rect x="27" y="42" width="10" height="14" fill="#8A6642" stroke={ink} strokeWidth="2.4" />
        </svg>
      );
    case "book":
      return (
        <svg viewBox="0 0 64 64" className={cls} aria-hidden="true" focusable="false">
          <path d="M14 12h26a6 6 0 0 1 6 6v34H20a6 6 0 0 1-6-6Z" fill="#2F7FB8" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
          <path d="M14 46V12" stroke={ink} strokeWidth="3" />
          <path d="M22 24h16M22 32h16M22 40h11" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case "ball":
      return (
        <svg viewBox="0 0 64 64" className={cls} aria-hidden="true" focusable="false">
          <circle cx="32" cy="32" r="22" fill="#E4572E" stroke={ink} strokeWidth="3" />
          <path d="M14 24c10 6 26 6 36 0M12 38c12 6 28 6 40 0" fill="none" stroke="#FFFFFF" strokeWidth="3.4" />
          <path d="M32 10v44" stroke="#FFFFFF" strokeWidth="3.4" opacity="0.7" />
        </svg>
      );
    case "bus":
      return (
        <svg viewBox="0 0 64 64" className={cls} aria-hidden="true" focusable="false">
          <rect x="8" y="14" width="48" height="32" rx="7" fill="#FFB340" stroke={ink} strokeWidth="3" />
          <rect x="14" y="20" width="11" height="10" fill="#BFE3F2" stroke={ink} strokeWidth="2" />
          <rect x="28" y="20" width="11" height="10" fill="#BFE3F2" stroke={ink} strokeWidth="2" />
          <rect x="42" y="20" width="9" height="10" fill="#BFE3F2" stroke={ink} strokeWidth="2" />
          <circle cx="20" cy="48" r="6" fill={ink} />
          <circle cx="44" cy="48" r="6" fill={ink} />
        </svg>
      );
    case "cup":
      return (
        <svg viewBox="0 0 64 64" className={cls} aria-hidden="true" focusable="false">
          <path d="M14 18h32l-3 28a6 6 0 0 1-6 5H23a6 6 0 0 1-6-5Z" fill="#2F7FB8" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
          <path d="M46 24h4a8 8 0 0 1 0 16h-5" fill="none" stroke={ink} strokeWidth="3" />
          <path d="M24 10c0 3 3 3 3 6M34 10c0 3 3 3 3 6" fill="none" stroke="#8FC3E4" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );
    case "mango":
      return (
        <svg viewBox="0 0 64 64" className={cls} aria-hidden="true" focusable="false">
          <path d="M32 10c8-4 16-2 20 2-4 6-12 8-20 6-2-3-2-5 0-8Z" fill="#58B368" stroke={ink} strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M32 16c-10 2-16 12-14 22 2 12 14 18 24 15 10-3 14-12 12-22C52 20 42 14 32 16Z" fill="#F2A03D" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
          <path d="M24 26c-2 5-1 11 3 15" fill="none" stroke="#FFE1B0" strokeWidth="3.4" strokeLinecap="round" />
        </svg>
      );
    case "eye":
      return (
        <svg viewBox="0 0 64 64" className={cls} aria-hidden="true" focusable="false">
          <ellipse cx="32" cy="32" rx="22" ry="13" fill="#FFFFFF" stroke={ink} strokeWidth="3" />
          <circle cx="32" cy="32" r="8" fill="#2F7FB8" stroke={ink} strokeWidth="2.4" />
          <circle cx="32" cy="32" r="3.4" fill={ink} />
        </svg>
      );
    case "ear":
      return (
        <svg viewBox="0 0 64 64" className={cls} aria-hidden="true" focusable="false">
          <path d="M26 10c10-2 20 6 20 16 0 8-4 12-8 16-3 3-8 5-12 3-3-2-4-6-2-9 1-2 3-3 3-6 0-4-2-6-4-8-2-4 0-10 3-12Z" fill="#F4BC8C" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
          <path d="M32 22c4 0 7 3 7 7" fill="none" stroke={ink} strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case "nose":
      return (
        <svg viewBox="0 0 64 64" className={cls} aria-hidden="true" focusable="false">
          <path d="M32 10c2 12 7 20 10 28 1 5-3 9-9 9h-6" fill="none" stroke="#CE8654" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );
    case "tongue":
      return (
        <svg viewBox="0 0 64 64" className={cls} aria-hidden="true" focusable="false">
          <path d="M12 24c8 14 26 20 40 10" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="32" cy="42" rx="11" ry="9" fill="#E86A92" stroke={ink} strokeWidth="3" />
          <path d="M32 36v10" stroke="#C24B73" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );
    case "hand":
      return (
        <svg viewBox="0 0 64 64" className={cls} aria-hidden="true" focusable="false">
          <rect x="22" y="16" width="22" height="30" rx="10" fill="#F4BC8C" stroke={ink} strokeWidth="3" />
          <path d="M28 20v20M34 18v22M40 20v18" stroke={ink} strokeWidth="2.2" strokeLinecap="round" opacity="0.55" />
          <rect x="24" y="44" width="18" height="10" rx="5" fill="#F4BC8C" stroke={ink} strokeWidth="3" />
        </svg>
      );
    case "doctor":
      return (
        <svg viewBox="0 0 64 64" className={cls} aria-hidden="true" focusable="false">
          <circle cx="32" cy="26" r="13" fill="#F4BC8C" stroke={ink} strokeWidth="3" />
          <path d="M16 56c2-10 8-15 16-15s14 5 16 15Z" fill="#FFFFFF" stroke={ink} strokeWidth="3" />
          <rect x="29" y="46" width="6" height="14" fill="#E4572E" />
          <rect x="25" y="50" width="14" height="6" fill="#E4572E" />
          <circle cx="27" cy="25" r="2" fill={ink} /><circle cx="37" cy="25" r="2" fill={ink} />
        </svg>
      );
    case "teacher":
      return (
        <svg viewBox="0 0 64 64" className={cls} aria-hidden="true" focusable="false">
          <circle cx="32" cy="12" r="6" fill="#3B4157" stroke={ink} strokeWidth="2.6" />
          <circle cx="32" cy="28" r="13" fill="#F4BC8C" stroke={ink} strokeWidth="3" />
          <rect x="16" y="44" width="32" height="14" rx="3" fill="#6C50CD" stroke={ink} strokeWidth="3" />
          <path d="M32 44v14" stroke="#FFFFFF" strokeWidth="2.6" />
          <circle cx="27" cy="27" r="2" fill={ink} /><circle cx="37" cy="27" r="2" fill={ink} />
        </svg>
      );
    case "farmer":
      return (
        <svg viewBox="0 0 64 64" className={cls} aria-hidden="true" focusable="false">
          <circle cx="32" cy="30" r="12" fill="#F4BC8C" stroke={ink} strokeWidth="3" />
          <ellipse cx="32" cy="20" rx="20" ry="6" fill="#F2C14E" stroke={ink} strokeWidth="3" />
          <path d="M24 20c1-7 4-10 8-10s7 3 8 10Z" fill="#F2C14E" stroke={ink} strokeWidth="3" />
          <path d="M16 58c2-9 8-14 16-14s14 5 16 14Z" fill="#58B368" stroke={ink} strokeWidth="3" />
          <circle cx="28" cy="29" r="2" fill={ink} /><circle cx="36" cy="29" r="2" fill={ink} />
        </svg>
      );
    case "firefighter":
      return (
        <svg viewBox="0 0 64 64" className={cls} aria-hidden="true" focusable="false">
          <circle cx="32" cy="30" r="12" fill="#F4BC8C" stroke={ink} strokeWidth="3" />
          <path d="M20 22c1-9 6-13 12-13s11 4 12 13Z" fill="#E4572E" stroke={ink} strokeWidth="3" />
          <ellipse cx="32" cy="23" rx="17" ry="4.5" fill="#E4572E" stroke={ink} strokeWidth="3" />
          <path d="M16 58c2-9 8-14 16-14s14 5 16 14Z" fill="#33405E" stroke={ink} strokeWidth="3" />
          <circle cx="28" cy="30" r="2" fill={ink} /><circle cx="36" cy="30" r="2" fill={ink} />
        </svg>
      );
    case "drop":
      return (
        <svg viewBox="0 0 64 64" className={cls} aria-hidden="true" focusable="false">
          <path d="M32 8C26 20 16 30 16 42a16 16 0 0 0 32 0C48 30 38 20 32 8Z" fill="#5DA9D6" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
          <path d="M24 42a8 8 0 0 0 6 8" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case "cloud":
      return (
        <svg viewBox="0 0 64 64" className={cls} aria-hidden="true" focusable="false">
          <g fill="#E8EEF4" stroke={ink} strokeWidth="3">
            <circle cx="24" cy="38" r="12" /><circle cx="38" cy="30" r="14" /><circle cx="48" cy="40" r="10" />
          </g>
          <path d="M14 44h36" stroke={ink} strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case "rain":
      return (
        <svg viewBox="0 0 64 64" className={cls} aria-hidden="true" focusable="false">
          <g fill="#E8EEF4" stroke={ink} strokeWidth="3">
            <circle cx="24" cy="28" r="11" /><circle cx="38" cy="21" r="13" /><circle cx="47" cy="30" r="9" />
          </g>
          <path d="M20 42l-3 10M32 44l-3 10M44 42l-3 10" stroke="#2F7FB8" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case "wind":
      return (
        <svg viewBox="0 0 64 64" className={cls} aria-hidden="true" focusable="false">
          <path d="M8 24h30a10 10 0 1 0-10-10M4 38h38a10 10 0 1 1-10 10M14 52h20" fill="none" stroke="#5DA9D6" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );
    case "umbrella":
      return (
        <svg viewBox="0 0 64 64" className={cls} aria-hidden="true" focusable="false">
          <path d="M8 34a24 24 0 0 1 48 0c-5-4-8 2-12 0s-7 2-12 0-8 2-12 0-7 2-12 0Z" fill="#E4572E" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
          <path d="M32 34v16a6 6 0 0 0 12 0" fill="none" stroke={ink} strokeWidth="3.4" strokeLinecap="round" />
          <path d="M32 10v-4" stroke={ink} strokeWidth="3.4" strokeLinecap="round" />
        </svg>
      );
    case "banana":
      return (
        <svg viewBox="0 0 64 64" className={cls} aria-hidden="true" focusable="false">
          <path d="M12 12c4 22 20 38 42 40-2 6-8 8-14 6C24 54 12 36 10 18c0-4 1-6 2-6Z" fill="#FFD94D" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
          <path d="M16 18c6 16 16 26 30 30" fill="none" stroke="#E8B93B" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case "carrot":
      return (
        <svg viewBox="0 0 64 64" className={cls} aria-hidden="true" focusable="false">
          <path d="M24 16c-2 14 6 30 18 38 2 1 4-1 3-3-4-12-6-24-4-35-5-2-16-2-17 0Z" fill="#E8832E" stroke={ink} strokeWidth="3" strokeLinejoin="round" transform="rotate(18 32 32)" />
          <path d="M28 14c-6-6-12-6-15-2 4 2 8 5 10 8M32 12c0-7 4-10 8-9-1 4-3 8-6 10" fill="none" stroke="#3E8E52" strokeWidth="3.4" strokeLinecap="round" />
        </svg>
      );
    case "egg":
      return (
        <svg viewBox="0 0 64 64" className={cls} aria-hidden="true" focusable="false">
          <ellipse cx="32" cy="34" rx="17" ry="22" fill="#FFFFFF" stroke={ink} strokeWidth="3" />
          <circle cx="32" cy="38" r="8" fill="#FFB340" stroke={ink} strokeWidth="2.6" />
        </svg>
      );
    case "seed":
      return (
        <svg viewBox="0 0 64 64" className={cls} aria-hidden="true" focusable="false">
          <ellipse cx="32" cy="36" rx="13" ry="18" fill="#8A6642" stroke={ink} strokeWidth="3" transform="rotate(18 32 36)" />
          <path d="M28 26c-3 5-3 12 0 18" fill="none" stroke="#C99B6A" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case "sprout":
      return (
        <svg viewBox="0 0 64 64" className={cls} aria-hidden="true" focusable="false">
          <path d="M32 56V30" stroke="#3E8E52" strokeWidth="4.4" strokeLinecap="round" />
          <ellipse cx="22" cy="24" rx="11" ry="7" fill="#58B368" stroke={ink} strokeWidth="2.8" transform="rotate(-28 22 24)" />
          <ellipse cx="42" cy="24" rx="11" ry="7" fill="#58B368" stroke={ink} strokeWidth="2.8" transform="rotate(28 42 24)" />
        </svg>
      );
    case "bin":
      return (
        <svg viewBox="0 0 64 64" className={cls} aria-hidden="true" focusable="false">
          <path d="M18 18h28l-3 36H21Z" fill="#7A8AA0" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
          <rect x="13" y="11" width="38" height="8" rx="4" fill="#33405E" stroke={ink} strokeWidth="2.6" />
          <path d="M27 28v16M37 28v16" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
        </svg>
      );
    case "road":
      return (
        <svg viewBox="0 0 64 64" className={cls} aria-hidden="true" focusable="false">
          <rect x="6" y="22" width="52" height="20" rx="4" fill="#5A6575" stroke={ink} strokeWidth="3" />
          <path d="M12 32h40" stroke="#FFFFFF" strokeWidth="3.4" strokeDasharray="8 7" strokeLinecap="round" />
        </svg>
      );
    case "school":
      return (
        <svg viewBox="0 0 64 64" className={cls} aria-hidden="true" focusable="false">
          <path d="M32 6v10M32 6l12 4-12 4" fill="#FFB340" stroke={ink} strokeWidth="2.6" strokeLinejoin="round" />
          <rect x="12" y="24" width="40" height="30" fill="#FFF3D9" stroke={ink} strokeWidth="3" />
          <path d="M8 26L32 14l24 12Z" fill="#E4572E" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
          <rect x="27" y="40" width="10" height="14" fill="#8A6642" stroke={ink} strokeWidth="2.4" />
          <rect x="16" y="32" width="8" height="9" fill="#BFE3F2" stroke={ink} strokeWidth="2" />
          <rect x="40" y="32" width="8" height="9" fill="#BFE3F2" stroke={ink} strokeWidth="2" />
        </svg>
      );
    case "shop":
      return (
        <svg viewBox="0 0 64 64" className={cls} aria-hidden="true" focusable="false">
          <path d="M10 22a22 12 0 0 1 44 0l-4 6H14Z" fill="#E86A92" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
          <rect x="15" y="30" width="34" height="24" fill="#FFF3D9" stroke={ink} strokeWidth="3" />
          <rect x="26" y="40" width="12" height="14" fill="#8A6642" stroke={ink} strokeWidth="2.4" />
          <rect x="18" y="34" width="7" height="7" fill="#BFE3F2" stroke={ink} strokeWidth="2" />
          <rect x="39" y="34" width="7" height="7" fill="#BFE3F2" stroke={ink} strokeWidth="2" />
        </svg>
      );
  }
}

interface CountableProps {
  readonly index: number;
  readonly label: string;
  readonly objectKind: "apple" | "star" | ShapeKind;
  readonly countNumber: number | undefined;
  readonly onCount: (index: number) => void;
  readonly actionLabel?: string;
  readonly skipped?: boolean;
}

function CountableObject({ index, label, objectKind, countNumber, onCount, actionLabel = "Tap to count it", skipped }: CountableProps) {
  const counted = countNumber !== undefined;
  return (
    <button
      type="button"
      onClick={() => onCount(index)}
      aria-pressed={counted}
      aria-label={
        counted
          ? `${label} number ${countNumber}`
          : `${label}. ${actionLabel}`
      }
      className={cn(
        "relative flex size-16 items-center justify-center rounded-full bg-surface shadow-card transition-transform sm:size-20",
        "hover:-translate-y-0.5 focus-visible:outline-none focus-visible:shadow-focus",
        counted && "bg-brand-soft ring-2 ring-brand/40",
        skipped && "ring-2 ring-warning/70",
      )}
    >
      {objectKind === "apple" || objectKind === "star" ? (
        <ObjectGlyph objectKind={objectKind} />
      ) : (
        <ShapeGlyph shape={objectKind} />
      )}
      {counted ? (
        <span
          aria-hidden="true"
          className="animate-pop absolute -top-2 -right-2 flex size-8 items-center justify-center rounded-full bg-brand font-display text-base font-extrabold text-white shadow-card"
        >
          {countNumber}
        </span>
      ) : null}
    </button>
  );
}

function useCounting(total: number) {
  const [order, setOrder] = useState<readonly number[]>([]);
  const countOf = useMemo(() => {
    const map = new Map<number, number>();
    order.forEach((objectIndex, position) => {
      map.set(objectIndex, position + 1);
    });
    return map;
  }, [order]);

  const handleCount = (index: number) => {
    if (order.includes(index)) return; // already counted — keep its number
    if (order.length >= total) return;
    setOrder((prev) => [...prev, index]);
  };

  return { countOf, handleCount, countedTotal: order.length };
}

export function ActivityVisuals({
  visual,
  onChoice,
  onComplete,
  onSpeakForm,
  answerLocked,
  hideFindCount,
}: {
  readonly visual: ActivityVisual;
  readonly answerLocked?: boolean;
  readonly hideFindCount?: boolean;
  readonly onSpeakForm?: (text: string) => void;
  /** Choice callback for English interaction visuals; tap = answer. */
  readonly onChoice?: (value: string) => void;
  /** Completion callback for Maths teach visuals; finished manipulating = signal. */
  readonly onComplete?: () => void;
}) {
  if (visual.type === "sequence") {
    return <SequenceDisplay visual={visual} onComplete={onComplete} />;
  }

  if (visual.type === "count") {
    return <CountRow visual={visual} onComplete={onComplete} />;
  }

  if (visual.type === "compare") {
    return <CompareGroups visual={visual} onComplete={onComplete} />;
  }

  if (visual.type === "shapes") {
    return <ShapesRow visual={visual} onComplete={onComplete} />;
  }

  if (visual.type === "pattern") {
    return <PatternRow visual={visual} onChoice={onChoice} onComplete={onComplete} />;
  }

  if (visual.type === "join") {
    return <JoinGroups visual={visual} onComplete={onComplete} />;
  }

  if (visual.type === "takeaway") {
    return <TakeAwayGroups visual={visual} onComplete={onComplete} />;
  }

  if (visual.type === "picture-choice") {
    return <PictureChoice visual={visual} onChoice={onChoice} onSpeak={onSpeakForm} onComplete={onComplete} />;
  }

  if (visual.type === "letter-choice") {
    return <LetterChoice visual={visual} onChoice={onChoice} onSpeak={onSpeakForm} onComplete={onComplete} />;
  }

  if (visual.type === "letter-match") {
    return <LetterMatch visual={visual} onChoice={onChoice} />;
  }

  if (visual.type === "word-build") {
    return <WordBuild visual={visual} onChoice={onChoice} />;
  }

  if (visual.type === "sentence-build") {
    return <SentenceBuild visual={visual} onChoice={onChoice} />;
  }

  if (visual.type === "story-scene") {
    return <StoryScene visual={visual} onSpeak={onSpeakForm} onComplete={onComplete} />;
  }

  if (visual.type === "picture-match") {
    return <PictureMatch visual={visual} onChoice={onChoice} />;
  }

  if (visual.type === "sorting-bins") {
    return <SortingBins visual={visual} onChoice={onChoice} />;
  }

  if (visual.type === "sequence-steps") {
    return <SequenceSteps visual={visual} onChoice={onChoice} />;
  }

  if (visual.type === "collect-set") {
    return <CollectSet visual={visual} onChoice={onChoice} />;
  }

  if (visual.type === "letter-forms") {
    return <LetterForms visual={visual} onChoice={onChoice} onSpeakForm={onSpeakForm} />;
  }

  if (visual.type === "memory-match") {
    return <MemoryMatch visual={visual} onChoice={onChoice} />;
  }

  if (visual.type === "find-scene") {
    return <FindScene visual={visual} onChoice={onChoice} hideCount={hideFindCount} />;
  }

  if (visual.type === "experiment") {
    return <ExperimentLab visual={visual} onChoice={onChoice} />;
  }

  if (visual.type === "ten-frame") {
    return <TenFrame visual={visual} onChoice={onChoice} answerLocked={answerLocked} />;
  }

  return <GroupsRow visual={visual} onComplete={onComplete} />;
}

function SequenceDisplay({
  visual,
  onComplete,
}: {
  readonly visual: Extract<ActivityVisual, { type: "sequence" }>;
  readonly onComplete?: () => void;
}) {
  const [revealed, setRevealed] = useState(false);
  const hiddenIndex = visual.sequence.indexOf(null);
  const previous = hiddenIndex > 0 ? visual.sequence[hiddenIndex - 1] : null;
  const next = hiddenIndex >= 0 ? visual.sequence[hiddenIndex + 1] : null;
  const missing =
    previous !== null && previous !== undefined
      ? previous + 1
      : next !== null && next !== undefined
        ? next - 1
        : 0;
  const sequenceLabel = visual.sequence
    .map((value) =>
      value === null ? (revealed ? String(missing) : "blank") : String(value),
    )
    .join(", ");
  return (
    <div
      className="flex flex-wrap items-center justify-center gap-3 sm:gap-4"
      aria-label={`Number sequence: ${sequenceLabel}`}
    >
      {visual.sequence.map((value, index) => {
        if (value !== null) {
          return (
            <span
              key={index}
              aria-hidden="true"
              className="flex size-16 items-center justify-center rounded-2xl bg-surface font-display text-3xl font-extrabold text-ink shadow-card sm:size-20 sm:text-4xl"
            >
              {value}
            </span>
          );
        }
        if (onComplete && !revealed) {
          return (
            <button
              key={index}
              type="button"
              onClick={() => {
                setRevealed(true);
                onComplete();
              }}
              aria-label="Hidden number. Tap to reveal it"
              className="flex size-16 animate-pulse items-center justify-center rounded-2xl border-4 border-dashed border-brand/50 bg-brand-soft font-display text-3xl font-extrabold text-brand-strong transition hover:scale-105 focus-visible:shadow-focus focus-visible:outline-none sm:size-20"
            >
              ?
            </button>
          );
        }
        return (
          <span
            key={index}
            aria-hidden="true"
            className={cn(
              "flex size-16 items-center justify-center rounded-2xl border-4 border-dashed font-display text-3xl font-extrabold sm:size-20",
              revealed
                ? "animate-pop border-transparent bg-surface text-brand-strong shadow-card sm:text-4xl"
                : "border-brand/50 bg-brand-soft text-brand-strong",
            )}
          >
            {revealed ? missing : "?"}
          </span>
        );
      })}
    </div>
  );
}

function CompareGroup({
  label,
  count,
  objectKind,
  objectLabel,
  onComplete,
}: {
  readonly label: string;
  readonly count: number;
  readonly objectKind: Extract<ActivityVisualCompare, { type: "compare" }>["objectKind"];
  readonly objectLabel: string;
  readonly onComplete?: () => void;
}) {
  const { countOf, handleCount } = useCounting(count);
  const handleTap = (index: number) => {
    const alreadyCounted = countOf.has(index);
    handleCount(index);
    if (!alreadyCounted && countingComplete(countOf.size + 1, count)) {
      onComplete?.();
    }
  };
  return (
    <div
      role="group"
      aria-label={`${label}: ${count} ${objectLabel}s. Tap each one to count.`}
      className="w-full flex-1 rounded-3xl border-2 border-dashed border-accent-strong/30 bg-accent-soft/60 p-4"
    >
      <p className="mb-3 text-center font-display text-sm font-bold tracking-wide text-accent-strong uppercase">
        {label}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        {Array.from({ length: count }, (_, index) => (
          <CountableObject
            key={index}
            index={index}
            label={`${label} ${objectLabel} ${index + 1}`}
            objectKind={objectKind}
            countNumber={countOf.get(index)}
            onCount={handleTap}
          />
        ))}
      </div>
    </div>
  );
}

function CompareGroups({
  visual,
  onComplete,
}: {
  readonly visual: ActivityVisualCompare;
  readonly onComplete?: () => void;
}) {
  const [leftDone, setLeftDone] = useState(false);
  const [rightDone, setRightDone] = useState(false);
  const handleLeft = () => {
    setLeftDone(true);
    if (bothGroupsComplete(true, rightDone)) onComplete?.();
  };
  const handleRight = () => {
    setRightDone(true);
    if (bothGroupsComplete(leftDone, true)) onComplete?.();
  };
  return (
    <div
      aria-label="Two groups to compare. Count both groups, then choose your answer."
      className="flex flex-col gap-4 sm:flex-row sm:items-start"
    >
      <CompareGroup
        label={visual.leftLabel}
        count={visual.leftCount}
        objectKind={visual.objectKind}
        objectLabel={visual.objectLabel}
        onComplete={handleLeft}
      />
      <CompareGroup
        label={visual.rightLabel}
        count={visual.rightCount}
        objectKind={visual.objectKind}
        objectLabel={visual.objectLabel}
        onComplete={handleRight}
      />
    </div>
  );
}

function ShapesRow({
  visual,
  onComplete,
}: {
  readonly visual: ActivityVisualShapes;
  readonly onComplete?: () => void;
}) {
  const targetCount = answerForShapesVisual(visual);
  const { countOf, handleCount } = useCounting(targetCount);
  const [skippedIndex, setSkippedIndex] = useState<number | null>(null);
  const targetNames = visual.targets.map((shape) => shape + "s").join(" and ");
  const handleTap = (index: number) => {
    const shape = visual.shapes[index];
    if (!shape || !visual.targets.includes(shape)) {
      setSkippedIndex(index);
      return;
    }
    setSkippedIndex(null);
    if (countOf.has(index)) return;
    handleCount(index);
    if (countingComplete(countOf.size + 1, targetCount)) onComplete?.();
  };
  return (
    <div className="flex flex-col items-center gap-3">
      <div role="group" aria-label={"Find the " + targetNames} className="flex max-w-md flex-wrap items-center justify-center gap-3 sm:gap-4">
        {visual.shapes.map((shape, index) => (
          <CountableObject
            key={index}
            index={index}
            label={shape + " " + (index + 1)}
            objectKind={shape}
            countNumber={countOf.get(index)}
            onCount={handleTap}
            actionLabel="Tap to check it"
            skipped={skippedIndex === index}
          />
        ))}
      </div>
      <p role="status" className="text-center text-sm font-bold text-muted">
        {skippedIndex === null ? "Tap only the " + targetNames + "." :
          "Skip that one. Look for " + targetNames + "."}
      </p>
    </div>
  );
}

const SHAPE_LABELS: Readonly<Record<ShapeKind, string>> = {
  circle: "Circle",
  square: "Square",
  triangle: "Triangle",
  rectangle: "Rectangle",
};

/** Shape pattern completion: look at the repeating unit, tap what comes next. */
function PatternRow({
  visual,
  onChoice,
  onComplete,
}: {
  readonly visual: ActivityVisualPattern;
  readonly onChoice?: (value: string) => void;
  readonly onComplete?: () => void;
}) {
  const expected = answerForPatternVisual(visual);
  const [picked, setPicked] = useState<ShapeKind | null>(null);
  const [solved, setSolved] = useState(false);
  const teachingMode = !!onComplete;

  const handlePick = (shape: ShapeKind) => {
    if (solved) return;
    setPicked(shape);
    const correct = shape === expected;
    if (correct) setSolved(true);
    if (teachingMode) {
      if (correct) onComplete();
      return;
    }
    onChoice?.(shape);
  };

  const sequenceNames = visual.sequence
    .map((shape) => SHAPE_LABELS[shape].toLowerCase())
    .join(", ");

  return (
    <div
      aria-label={`Repeating shape pattern: ${sequenceNames}. Which shape comes next?`}
      className="flex w-full max-w-xl flex-col items-center gap-5"
    >
      <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3" aria-hidden="true">
        {visual.sequence.map((shape, index) => (
          <span
            key={index}
            className="animate-pop flex size-16 items-center justify-center rounded-2xl border-2 border-border bg-surface shadow-card sm:size-20"
            style={{ animationDelay: `${index * 70}ms` }}
          >
            <ShapeGlyph shape={shape} />
          </span>
        ))}
        <span className="font-display text-2xl font-extrabold text-brand-strong">→</span>
        <span
          className={cn(
            "flex size-16 items-center justify-center rounded-2xl border-4 border-dashed font-display text-3xl font-extrabold sm:size-20",
            solved
              ? "animate-pop border-success bg-success-soft text-success"
              : "animate-pulse border-brand/60 bg-brand-soft text-brand-strong",
          )}
        >
          {solved && expected ? <ShapeGlyph shape={expected} /> : "?"}
        </span>
      </div>

      <div
        role="group"
        aria-label="Pick the shape that comes next"
        className="flex flex-wrap items-center justify-center gap-3"
      >
        {visual.choices.map((shape) => {
          const isPicked = picked === shape;
          const isCorrect = teachingMode && isPicked && shape === expected;
          return (
            <button
              key={shape}
              type="button"
              onClick={() => handlePick(shape)}
              aria-label={`${SHAPE_LABELS[shape]} — choose this shape`}
              aria-pressed={isPicked}
              className={cn(
                CHOICE_BUTTON,
                "size-20 rounded-full sm:size-24",
                isPicked && "border-brand bg-brand-soft ring-4 ring-brand/20",
                isCorrect && "animate-pop border-success bg-success-soft ring-4 ring-success/20",
                teachingMode && isPicked && shape !== expected && "border-warning bg-warning-soft",
              )}
            >
              <ShapeGlyph shape={shape} />
            </button>
          );
        })}
      </div>

      <p aria-live="polite" className="min-h-6 text-center font-display text-base font-bold text-ink-soft">
        {teachingMode
          ? solved
            ? `Yes! ${expected ? SHAPE_LABELS[expected] : "That shape"} comes next — the pattern repeats!`
            : picked
              ? "Not yet — look at the repeating part again."
              : "Look at the repeating part, then tap the next shape."
          : picked
            ? `You chose ${SHAPE_LABELS[picked]}.`
            : "Look at the repeating part, then tap the next shape."}
      </p>
    </div>
  );
}

function JoinGroups({ visual, onComplete }: {
  readonly visual: ActivityVisualJoin;
  readonly onComplete?: () => void;
}) {
  const [firstDone, setFirstDone] = useState(visual.firstCount === 0);
  const [secondDone, setSecondDone] = useState(visual.secondCount === 0);
  const [joined, setJoined] = useState(false);
  const [countedAll, setCountedAll] = useState(false);
  const total = visual.firstCount + visual.secondCount;
  return (
    <div className="flex w-full flex-col items-center gap-3">
      {joined ? (
        <>
          <CompareGroup key="combined" label={visual.combinedLabel} count={total}
            objectKind={visual.objectKind} objectLabel={visual.objectLabel}
            onComplete={() => { setCountedAll(true); onComplete?.(); }} />
          <p aria-live="polite" className="text-xl font-extrabold text-brand-strong">
            {countedAll ? <>{visual.firstCount} + {visual.secondCount} = {total}</> : "Count them all."}
          </p>
        </>
      ) : (
        <>
          <div className="flex w-full flex-col items-center gap-3 md:flex-row md:items-start">
            <CompareGroup label={visual.firstLabel} count={visual.firstCount} objectKind={visual.objectKind}
              objectLabel={visual.objectLabel} onComplete={() => setFirstDone(true)} />
            <span aria-hidden="true" className="text-3xl font-extrabold text-accent-strong">+</span>
            <CompareGroup label={visual.secondLabel} count={visual.secondCount} objectKind={visual.objectKind}
              objectLabel={visual.objectLabel} onComplete={() => setSecondDone(true)} />
          </div>
          <button type="button" disabled={!firstDone || !secondDone} onClick={() => {
            setJoined(true);
            if (total === 0) { setCountedAll(true); onComplete?.(); }
          }} className="min-h-12 rounded-full bg-brand px-6 font-bold text-white focus-visible:outline-2 disabled:opacity-50">
            Put together
          </button>
        </>
      )}
    </div>
  );
}

function TakeAwayGroups({
  visual,
  onComplete,
}: {
  readonly visual: ActivityVisualTakeAway;
  readonly onComplete?: () => void;
}) {
  const remaining = visual.startCount - visual.takeCount;
  return (
    <div
      aria-label="Taking objects away. Count the first group, see what was taken away, then count what is left."
      className="flex flex-col items-center gap-3"
    >
      <CompareGroup
        label={visual.startLabel}
        count={visual.startCount}
        objectKind={visual.objectKind}
        objectLabel={visual.objectLabel}
      />
      <div
        role="group"
        aria-label={`${visual.takenLabel}: ${visual.takeCount} ${visual.objectLabel}s taken away.`}
        className="w-full rounded-3xl border-2 border-dashed border-border-strong bg-surface-muted p-4 opacity-70"
      >
        <p className="mb-3 text-center font-display text-sm font-bold tracking-wide text-muted uppercase">
          {visual.takenLabel}
        </p>
        <div aria-hidden="true" className="flex flex-wrap items-center justify-center gap-3 grayscale">
          {Array.from({ length: visual.takeCount }, (_, index) => (
            <span
              key={index}
              className="flex size-16 items-center justify-center rounded-full bg-surface sm:size-20"
            >
              <ObjectGlyph objectKind={visual.objectKind} />
            </span>
          ))}
        </div>
      </div>
      <CompareGroup
        label={visual.remainingLabel}
        count={remaining}
        objectKind={visual.objectKind}
        objectLabel={visual.objectLabel}
        onComplete={onComplete}
      />
    </div>
  );
}

const CHOICE_BUTTON =
  "flex min-h-24 flex-col items-center justify-center gap-1 rounded-3xl border-2 border-border bg-surface px-3 py-3 shadow-card transition hover:-translate-y-0.5 hover:border-brand/50 hover:bg-brand-soft active:scale-95 focus-visible:shadow-focus focus-visible:outline-none";

function PictureChoice({
  visual,
  onChoice,
  onComplete,
  onSpeak,
}: {
  readonly visual: ActivityVisualPictureChoice;
  readonly onChoice?: (value: string) => void;
  readonly onComplete?: () => void;
  readonly onSpeak?: (line: string) => void;
}) {
  const [discoveredIds, setDiscoveredIds] = useState<ReadonlySet<string>>(new Set());
  const handlePick = (itemId: string, label: string) => {
    if (!discoveredIds.has(itemId)) {
      const next = new Set(discoveredIds).add(itemId);
      setDiscoveredIds(next);
      if (next.size === visual.items.length) onComplete?.();
    }
    onSpeak?.(label);
    onChoice?.(label);
  };
  return (
    <div
      role="group"
      aria-label="Choose the picture that answers the question"
      className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4"
    >
      {visual.items.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => handlePick(item.id, item.label)}
          aria-label={item.label}
          aria-pressed={discoveredIds.has(item.id)}
          className={cn(CHOICE_BUTTON, discoveredIds.has(item.id) && "border-brand bg-brand-soft")}
        >
          <PictureGlyph kind={item.kind} />
          <span className="font-display text-base font-extrabold text-ink">{item.label}</span>
        </button>
      ))}
    </div>
  );
}

function LetterChoice({
  visual,
  onChoice,
  onComplete,
  onSpeak,
}: {
  readonly visual: ActivityVisualLetterChoice;
  readonly onChoice?: (value: string) => void;
  readonly onComplete?: () => void;
  readonly onSpeak?: (line: string) => void;
}) {
  const [collected, setCollected] = useState<ReadonlySet<string>>(new Set());
  const handlePick = (letter: string) => {
    if (!collected.has(letter)) {
      const next = new Set(collected).add(letter);
      setCollected(next);
      if (next.size === visual.letters.length) onComplete?.();
    }
    onSpeak?.(letter);
    onChoice?.(letter);
  };
  return (
    <div
      role="group"
      aria-label="Choose the letter that answers the question"
      className="flex flex-wrap items-center justify-center gap-3 sm:gap-4"
    >
      {visual.letters.map((letter, index) => (
        <button
          key={`${letter}-${index}`}
          type="button"
          onClick={() => handlePick(letter)}
          aria-label={`Letter ${letter}`}
          aria-pressed={collected.has(letter)}
          className={cn(
            "flex min-h-20 min-w-20 items-center justify-center rounded-3xl border-2 px-4 font-display text-5xl font-extrabold shadow-card transition hover:-translate-y-0.5 hover:border-brand/50 hover:bg-brand-soft focus-visible:shadow-focus focus-visible:outline-none sm:min-h-24 sm:min-w-24 sm:text-6xl",
            collected.has(letter)
              ? "border-brand bg-brand-soft text-brand-strong"
              : "border-border bg-surface text-ink",
          )}
        >
          {letter}
        </button>
      ))}
    </div>
  );
}

function LetterForms({
  visual,
  onChoice,
  onSpeakForm,
}: {
  readonly visual: ActivityVisualLetterForms;
  readonly onChoice?: (value: string) => void;
  readonly onSpeakForm?: (text: string) => void;
}) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const selected = visual.forms[selectedIndex] ?? visual.forms[0];
  return (
    <div
      aria-label={`Letter forms of ${visual.base}. Tap a form to see how its sound changes`}
      className="flex flex-col items-center gap-4"
    >
      <div className="flex flex-wrap justify-center gap-3">
        {visual.forms.map((form, index) => (
          <button
            key={`${form.text}-${index}`}
            type="button"
            onClick={() => {
              setSelectedIndex(index);
              onSpeakForm?.(form.text);
              onChoice?.(form.text);
            }}
            aria-label={form.label}
            aria-pressed={selectedIndex === index}
            className={cn(
              "flex min-h-20 min-w-20 items-center justify-center rounded-3xl border-2 px-4 font-display text-5xl font-extrabold shadow-card transition hover:-translate-y-0.5 focus-visible:shadow-focus focus-visible:outline-none",
              selectedIndex === index
                ? "border-brand bg-brand-soft text-brand-strong"
                : "border-border bg-surface text-ink hover:border-brand/50",
            )}
          >
            {form.text}
          </button>
        ))}
      </div>
      {selected ? (
        <p aria-live="polite" className="flex items-baseline gap-3">
          <span className="font-display text-6xl font-extrabold text-brand-strong">{selected.text}</span>
          <span className="font-display text-lg font-bold text-ink">{selected.label}</span>
        </p>
      ) : null}
    </div>
  );
}

function LetterMatch({
  visual,
  onChoice,
}: {
  readonly visual: ActivityVisualLetterMatch;
  readonly onChoice?: (value: string) => void;
}) {
  const [selectedUpper, setSelectedUpper] = useState<string | null>(null);
  const [matched, setMatched] = useState<ReadonlySet<string>>(new Set());
  const lowers = [...visual.pairs].reverse();

  const handleLower = (pair: { readonly upper: string; readonly lower: string }) => {
    if (!selectedUpper || matched.has(pair.upper)) return;
    if (pair.upper === selectedUpper) {
      const next = new Set(matched).add(pair.upper);
      setMatched(next);
      setSelectedUpper(null);
      if (next.size === visual.pairs.length) onChoice?.("matched");
    } else {
      setSelectedUpper(null);
    }
  };

  return (
    <div aria-label="Letter matching puzzle: tap a capital letter, then tap its small partner" className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap items-start justify-center gap-6 sm:gap-10">
        <div className="flex flex-col gap-3">
          {visual.pairs.map((pair) => (
            <button
              key={pair.upper}
              type="button"
              onClick={() => setSelectedUpper(pair.upper)}
              aria-pressed={selectedUpper === pair.upper}
              className={cn(
                "flex min-h-16 min-w-16 items-center justify-center rounded-2xl border-2 font-display text-4xl font-extrabold shadow-card transition focus-visible:shadow-focus focus-visible:outline-none",
                matched.has(pair.upper)
                  ? "border-success bg-success text-white"
                  : selectedUpper === pair.upper
                    ? "border-brand bg-brand-soft text-brand-strong"
                    : "border-border bg-surface text-ink hover:border-brand/50",
              )}
            >
              {pair.upper}
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-3">
          {lowers.map((pair) => (
            <button
              key={pair.lower}
              type="button"
              onClick={() => handleLower(pair)}
              disabled={matched.has(pair.upper)}
              className={cn(
                "flex min-h-16 min-w-16 items-center justify-center rounded-2xl border-2 font-display text-4xl font-extrabold shadow-card transition focus-visible:shadow-focus focus-visible:outline-none",
                matched.has(pair.upper)
                  ? "border-success bg-success text-white"
                  : "border-border bg-surface text-ink hover:border-brand/50 hover:bg-brand-soft",
              )}
            >
              {pair.lower}
            </button>
          ))}
        </div>
      </div>
      <p aria-live="polite" className="font-display text-base font-bold text-muted">
        {matched.size === visual.pairs.length
          ? "All letters matched — wonderful!"
          : `${matched.size} of ${visual.pairs.length} matched`}
      </p>
    </div>
  );
}

function WordBuild({
  visual,
  onChoice,
}: {
  readonly visual: ActivityVisualWordBuild;
  readonly onChoice?: (value: string) => void;
}) {
  const [picked, setPicked] = useState<readonly number[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const built = picked.map((tileIndex) => visual.tiles[tileIndex] ?? "").join("");

  const pick = (tileIndex: number) => {
    if (submitted || picked.includes(tileIndex)) return;
    const next = [...picked, tileIndex];
    setPicked(next);
    const word = next.map((i) => visual.tiles[i] ?? "").join("");
    if (word.toLowerCase() === visual.targetWord.toLowerCase()) {
      setSubmitted(true);
      onChoice?.(visual.targetWord);
    }
  };

  return (
    <div aria-label={`Word building puzzle. Make the word ${visual.targetWord}`} className="flex flex-col items-center gap-4">
      <div aria-live="polite" aria-label={`Your word so far: ${built || "empty"}`} className="flex flex-wrap justify-center gap-2">
        {graphemes(visual.targetWord).map((grapheme, index) => {
          const shown = graphemes(built)[index];
          return (
          <span
            key={`${grapheme}-${index}`}
            className={cn(
              "flex min-h-14 min-w-14 items-center justify-center rounded-2xl border-2 font-display text-3xl font-extrabold",
              shown ? "border-brand bg-brand-soft text-brand-strong" : "border-dashed border-border-strong bg-surface text-muted",
            )}
          >
            {shown ?? "·"}
          </span>
          );
        })}
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        {visual.tiles.map((tile, index) => (
          <button
            key={index}
            type="button"
            onClick={() => pick(index)}
            disabled={picked.includes(index)}
            aria-label={`Letter tile ${tile}`}
            className={cn(
              "flex min-h-16 min-w-16 items-center justify-center rounded-2xl border-2 font-display text-4xl font-extrabold shadow-card transition focus-visible:shadow-focus focus-visible:outline-none",
              picked.includes(index)
                ? "border-border bg-surface-muted text-muted opacity-40"
                : "border-brand/40 bg-surface text-ink hover:-translate-y-0.5 hover:bg-brand-soft",
            )}
          >
            {tile}
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={() => { setPicked([]); setSubmitted(false); }}
        className="rounded-full border border-border bg-surface px-5 py-2 font-display text-sm font-bold text-ink shadow-card focus-visible:shadow-focus focus-visible:outline-none"
      >
        Start again
      </button>
    </div>
  );
}

function SentenceBuild({
  visual,
  onChoice,
}: {
  readonly visual: ActivityVisualSentenceBuild;
  readonly onChoice?: (value: string) => void;
}) {
  const [picked, setPicked] = useState<readonly number[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const builtWords = picked.map((i) => visual.words[i] ?? "");
  const built = builtWords.join(" ");

  const pick = (wordIndex: number) => {
    if (submitted || picked.includes(wordIndex)) return;
    const next = [...picked, wordIndex];
    setPicked(next);
    const sentence = next.map((i) => visual.words[i] ?? "").join(" ");
    if (sentence === visual.targetWords.join(" ")) {
      setSubmitted(true);
      onChoice?.(sentence);
    }
  };

  return (
    <div aria-label="Sentence train: tap the word cards in the right order" className="flex flex-col items-center gap-4">
      <div aria-live="polite" className="flex min-h-16 flex-wrap items-center justify-center gap-2 rounded-3xl bg-brand-soft px-4 py-3">
        {builtWords.length === 0 ? (
          <span className="font-display text-base font-bold text-muted">Your sentence will appear here…</span>
        ) : (
          <span className="font-display text-2xl font-extrabold text-brand-strong">{built}</span>
        )}
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        {visual.words.map((word, index) => (
          <button
            key={index}
            type="button"
            onClick={() => pick(index)}
            disabled={picked.includes(index)}
            aria-label={`Word card ${word}`}
            className={cn(
              "min-h-16 rounded-2xl border-2 px-5 font-display text-2xl font-extrabold shadow-card transition focus-visible:shadow-focus focus-visible:outline-none",
              picked.includes(index)
                ? "border-border bg-surface-muted text-muted opacity-40"
                : "border-brand/40 bg-surface text-ink hover:-translate-y-0.5 hover:bg-brand-soft",
            )}
          >
            {word}
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={() => { setPicked([]); setSubmitted(false); }}
        className="rounded-full border border-border bg-surface px-5 py-2 font-display text-sm font-bold text-ink shadow-card focus-visible:shadow-focus focus-visible:outline-none"
      >
        Start again
      </button>
    </div>
  );
}

function StoryScene({
  visual,
  onComplete,
  onSpeak,
}: {
  readonly visual: ActivityVisualStoryScene;
  readonly onComplete?: () => void;
  readonly onSpeak?: (line: string) => void;
}) {
  const [foundIds, setFoundIds] = useState<ReadonlySet<string>>(new Set());
  const [lastFoundId, setLastFoundId] = useState<string | null>(null);
  const found = visual.items.find((item) => item.id === lastFoundId);
  const handleDiscover = (itemId: string) => {
    setLastFoundId(itemId);
    const item = visual.items.find((entry) => entry.id === itemId);
    if (item) onSpeak?.(item.fact ? item.label + ". " + item.fact : item.label);
    if (!foundIds.has(itemId)) {
      const next = new Set(foundIds).add(itemId);
      setFoundIds(next);
      if (next.size === visual.items.length) onComplete?.();
    }
  };
  return (
    <div className="flex flex-col items-center gap-3">
      <div
        role="group"
        aria-label="Story scene. Tap a picture to discover who or what it is"
        className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4"
      >
        {visual.items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => handleDiscover(item.id)}
            aria-label={item.label}
            aria-pressed={foundIds.has(item.id)}
            className={cn(
              CHOICE_BUTTON,
              foundIds.has(item.id) && "border-brand bg-brand-soft",
            )}
          >
            <PictureGlyph kind={item.kind} />
            <span className="font-display text-sm font-extrabold text-ink">{item.label}</span>
          </button>
        ))}
      </div>
      <p aria-live="polite" className="min-h-6 font-display text-base font-bold text-brand-strong">
        {found
          ? found.fact
            ? `${found.label}! ${found.fact}`
            : `You found: ${found.label}!`
          : "Tap a picture in the story scene…"}
      </p>
    </div>
  );
}

function PictureMatch({
  visual,
  onChoice,
}: {
  readonly visual: ActivityVisualPictureMatch;
  readonly onChoice?: (value: string) => void;
}) {
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [matchedLeftIds, setMatchedLeftIds] = useState<ReadonlySet<string>>(new Set());
  const rights = [...visual.pairs].reverse();

  const handleRight = (pair: (typeof visual.pairs)[number]) => {
    if (!selectedLeftId || matchedLeftIds.has(pair.left.id)) return;
    if (pair.left.id === selectedLeftId) {
      const next = new Set(matchedLeftIds).add(pair.left.id);
      setMatchedLeftIds(next);
      setSelectedLeftId(null);
      if (next.size === visual.pairs.length) onChoice?.("matched");
    } else {
      setSelectedLeftId(null);
    }
  };

  const tileClass = (active: boolean, matched: boolean) =>
    cn(
      CHOICE_BUTTON,
      matched
        ? "border-success bg-success text-white opacity-80"
        : active
          ? "border-brand bg-brand-soft"
          : "",
    );

  return (
    <div
      aria-label="Matching puzzle: tap a picture on the left, then tap its partner on the right"
      className="flex flex-col items-center gap-4"
    >
      <div className="flex flex-wrap items-start justify-center gap-8">
        <div className="flex flex-col gap-3">
          {visual.pairs.map((pair) => (
            <button
              key={pair.left.id}
              type="button"
              onClick={() => setSelectedLeftId(pair.left.id)}
              aria-label={pair.left.label}
              aria-pressed={selectedLeftId === pair.left.id}
              className={tileClass(selectedLeftId === pair.left.id, matchedLeftIds.has(pair.left.id))}
            >
              <PictureGlyph kind={pair.left.kind} />
              <span className="font-display text-sm font-extrabold">{pair.left.label}</span>
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-3">
          {rights.map((pair) => (
            <button
              key={pair.right.id}
              type="button"
              onClick={() => handleRight(pair)}
              aria-label={pair.right.label}
              disabled={matchedLeftIds.has(pair.left.id)}
              className={tileClass(false, matchedLeftIds.has(pair.left.id))}
            >
              <PictureGlyph kind={pair.right.kind} />
              <span className="font-display text-sm font-extrabold">{pair.right.label}</span>
            </button>
          ))}
        </div>
      </div>
      <p aria-live="polite" className="font-display text-base font-bold text-muted">
        {matchedLeftIds.size === visual.pairs.length
          ? "All matched — wonderful!"
          : `${matchedLeftIds.size} of ${visual.pairs.length} matched`}
      </p>
    </div>
  );
}

function SortingBins({
  visual,
  onChoice,
}: {
  readonly visual: ActivityVisualSortingBins;
  readonly onChoice?: (value: string) => void;
}) {
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [placedIds, setPlacedIds] = useState<ReadonlySet<string>>(new Set());
  const trayItems = visual.items.filter((item) => !placedIds.has(item.id));

  const handleBin = (binId: string) => {
    if (!selectedItemId) return;
    const item = visual.items.find((entry) => entry.id === selectedItemId);
    setSelectedItemId(null);
    if (!item || item.binId !== binId) return;
    const next = new Set(placedIds).add(item.id);
    setPlacedIds(next);
    if (next.size === visual.items.length) onChoice?.("sorted");
  };

  return (
    <div aria-label="Sorting puzzle: tap an object, then tap the basket where it belongs" className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap justify-center gap-3">
        {trayItems.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSelectedItemId(item.id)}
            aria-label={item.label}
            aria-pressed={selectedItemId === item.id}
            className={cn(CHOICE_BUTTON, "min-h-20", selectedItemId === item.id && "border-brand bg-brand-soft")}
          >
            <PictureGlyph kind={item.kind} />
            <span className="font-display text-sm font-extrabold">{item.label}</span>
          </button>
        ))}
        {trayItems.length === 0 ? (
          <p aria-live="polite" className="font-display text-base font-bold text-brand-strong">
            Everything sorted — well done!
          </p>
        ) : null}
      </div>
      <div className="flex flex-wrap justify-center gap-4">
        {visual.bins.map((bin) => {
          const placedHere = visual.items.filter(
            (item) => placedIds.has(item.id) && item.binId === bin.id,
          );
          return (
            <button
              key={bin.id}
              type="button"
              onClick={() => handleBin(bin.id)}
              aria-label={`${bin.label} basket`}
              className="flex min-h-28 w-40 flex-col items-center gap-2 rounded-3xl border-2 border-dashed border-accent-strong/40 bg-accent-soft/60 px-3 py-3 shadow-card transition hover:bg-accent-soft focus-visible:shadow-focus focus-visible:outline-none"
            >
              <span className="font-display text-base font-extrabold text-accent-strong">{bin.label}</span>
              <span aria-hidden="true" className="flex flex-wrap justify-center gap-1">
                {placedHere.map((item) => (
                  <span key={item.id} className="scale-75">
                    <PictureGlyph kind={item.kind} />
                  </span>
                ))}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function SequenceSteps({
  visual,
  onChoice,
}: {
  readonly visual: ActivityVisualSequenceSteps;
  readonly onChoice?: (value: string) => void;
}) {
  const [nextIndex, setNextIndex] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [tryAgain, setTryAgain] = useState(false);
  const placed = visual.steps.slice(0, nextIndex);

  const pick = (tileId: string) => {
    if (submitted) return;
    const expected = visual.steps[nextIndex];
    if (!expected) return;
    if (expected.id !== tileId) { setTryAgain(true); return; }
    setTryAgain(false);
    const next = nextIndex + 1;
    setNextIndex(next);
    if (next === visual.steps.length) {
      setSubmitted(true);
      onChoice?.("completed");
    }
  };

  return (
    <div aria-label="Step-by-step puzzle: tap the pictures in the right order" className="flex flex-col items-center gap-4">
      <div aria-live="polite" className="flex flex-wrap justify-center gap-2">
        {visual.steps.map((step, index) => (
          <span
            key={step.id}
            className={cn(
              "flex min-w-20 flex-col items-center gap-1 rounded-2xl border-2 px-2 py-2",
              index < nextIndex
                ? "border-success bg-success-soft"
                : "border-dashed border-border-strong bg-surface",
            )}
          >
            {index < nextIndex ? <span aria-hidden="true" className="scale-75">
              <PictureGlyph kind={step.kind} />
            </span> : null}
            <span className="font-display text-xs font-extrabold text-ink">
              {index < nextIndex ? step.label : "?"}
            </span>
          </span>
        ))}
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        {visual.tiles.map((tile) => {
          const usedIndex = placed.findIndex((step) => step.id === tile.id);
          return (
            <button
              key={tile.id}
              type="button"
              onClick={() => pick(tile.id)}
              disabled={usedIndex >= 0}
              aria-label={tile.label}
              className={cn(
                CHOICE_BUTTON,
                "min-h-20",
                usedIndex >= 0 && "border-success bg-success opacity-60",
              )}
            >
              <PictureGlyph kind={tile.kind} />
              <span className="font-display text-sm font-extrabold">{tile.label}</span>
            </button>
          );
        })}
      </div>
      <p role="status" className="text-center font-bold text-muted">{tryAgain ? "Try a different picture for this step." : ""}</p>
      <button
        type="button"
        onClick={() => { setNextIndex(0); setSubmitted(false); setTryAgain(false); }}
        className="rounded-full border border-border bg-surface px-5 py-2 font-display text-sm font-bold text-ink shadow-card focus-visible:shadow-focus focus-visible:outline-none"
      >
        Start again
      </button>
    </div>
  );
}

function CollectSet({
  visual,
  onChoice,
}: {
  readonly visual: ActivityVisualCollectSet;
  readonly onChoice?: (value: string) => void;
}) {
  const [selectedIds, setSelectedIds] = useState<ReadonlySet<string>>(new Set());

  const toggle = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const finish = () => {
    const labels = visual.items
      .filter((item) => selectedIds.has(item.id))
      .map((item) => item.label)
      .sort((a, b) => a.localeCompare(b));
    onChoice?.(labels.join(","));
  };

  return (
    <div aria-label="Collecting puzzle: tap the pictures you need, then tap Finished" className="flex flex-col items-center gap-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {visual.items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => toggle(item.id)}
            aria-label={item.label}
            aria-pressed={selectedIds.has(item.id)}
            className={cn(
              CHOICE_BUTTON,
              selectedIds.has(item.id) && "border-success bg-success-soft",
            )}
          >
            <PictureGlyph kind={item.kind} />
            <span className="font-display text-sm font-extrabold">{item.label}</span>
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={finish}
        disabled={selectedIds.size === 0}
        className="rounded-full bg-brand px-8 py-3 font-display text-lg font-extrabold text-white shadow-raised transition hover:bg-brand-strong focus-visible:shadow-focus focus-visible:outline-none"
      >
        Finished collecting
      </button>
    </div>
  );
}

function MemoryMatch({
  visual,
  onChoice,
}: {
  readonly visual: ActivityVisualMemoryMatch;
  readonly onChoice?: (value: string) => void;
}) {
  const [openIds, setOpenIds] = useState<readonly string[]>([]);
  const [mismatchIds, setMismatchIds] = useState<readonly string[]>([]);
  const [matchedKinds, setMatchedKinds] = useState<ReadonlySet<string>>(new Set());
  const pairCount = new Set(visual.items.map((item) => item.kind)).size;

  const handleCard = (item: (typeof visual.items)[number]) => {
    if (matchedKinds.has(item.kind)) return;
    if (mismatchIds.length > 0) {
      setMismatchIds([]);
      setOpenIds([item.id]);
      return;
    }
    if (openIds.includes(item.id)) return;
    const next = [...openIds, item.id];
    if (next.length < 2) {
      setOpenIds(next);
      return;
    }
    const first = visual.items.find((entry) => entry.id === next[0]);
    if (first && first.kind === item.kind) {
      const matched = new Set(matchedKinds).add(item.kind);
      setMatchedKinds(matched);
      setOpenIds([]);
      if (matched.size === pairCount) onChoice?.("matched");
    } else {
      setMismatchIds(next);
      setOpenIds([]);
    }
  };

  return (
    <div aria-label="Memory matching game: flip two cards and find the matching pairs" className="flex flex-col items-center gap-4">
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 sm:gap-4">
        {visual.items.map((item) => {
          const visible =
            matchedKinds.has(item.kind) ||
            openIds.includes(item.id) ||
            mismatchIds.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleCard(item)}
              aria-label={visible ? item.label : "Hidden card"}
              aria-pressed={visible}
              disabled={matchedKinds.has(item.kind)}
              className={cn(
                CHOICE_BUTTON,
                "min-h-24",
                visible
                  ? matchedKinds.has(item.kind)
                    ? "border-success bg-success-soft animate-pop"
                    : "border-brand bg-brand-soft"
                  : "bg-brand text-white hover:bg-brand-strong",
              )}
            >
              {visible ? (
                <>
                  <PictureGlyph kind={item.kind} />
                  <span className="font-display text-sm font-extrabold">{item.label}</span>
                </>
              ) : (
                <span aria-hidden="true" className="font-display text-5xl font-extrabold">?</span>
              )}
            </button>
          );
        })}
      </div>
      <p aria-live="polite" className="font-display text-base font-bold text-muted">
        {matchedKinds.size === pairCount
          ? "All pairs found — wonderful memory!"
          : `${matchedKinds.size} of ${pairCount} pairs found`}
      </p>
    </div>
  );
}

function FindScene({
  visual,
  onChoice,
  hideCount,
}: {
  readonly visual: ActivityVisualFindScene;
  readonly hideCount?: boolean;
  readonly onChoice?: (value: string) => void;
}) {
  const [foundIds, setFoundIds] = useState<ReadonlySet<string>>(new Set());
  const [lastMissedId, setLastMissedId] = useState<string | null>(null);

  const handlePick = (itemId: string) => {
    if (foundIds.size === visual.targetIds.length) return;
    if (!visual.targetIds.includes(itemId)) {
      setLastMissedId(itemId);
      return;
    }
    if (foundIds.has(itemId)) return;
    setLastMissedId(null);
    const next = new Set(foundIds).add(itemId);
    setFoundIds(next);
    if (next.size === visual.targetIds.length) onChoice?.("found");
  };

  return (
    <div aria-label="Find the hidden objects in the scene" className="flex flex-col items-center gap-4">
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 sm:gap-4">
        {visual.items.map((item) => {
          const found = foundIds.has(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handlePick(item.id)}
              aria-label={item.label}
              aria-pressed={found}
              className={cn(
                CHOICE_BUTTON,
                "min-h-24",
                found && "border-success bg-success-soft animate-pop",
                lastMissedId === item.id && "animate-pulse border-warning",
              )}
            >
              <PictureGlyph kind={item.kind} />
              <span className="font-display text-sm font-extrabold">{item.label}</span>
              {found ? (
                <span aria-hidden="true" className="font-display text-xs font-extrabold text-success">Found!</span>
              ) : null}
            </button>
          );
        })}
      </div>
      <p aria-live="polite" className="font-display text-base font-bold text-muted">
        {foundIds.size === visual.targetIds.length
          ? "Everything found — super searching!"
          : lastMissedId
            ? "Not that one — keep looking!"
            : hideCount ? "Keep looking for apples." : `${foundIds.size} of ${visual.targetIds.length} found`}
      </p>
    </div>
  );
}

function ExperimentLab({
  visual,
  onChoice,
}: {
  readonly visual: ActivityVisualExperiment;
  readonly onChoice?: (value: string) => void;
}) {
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);
  const picked = visual.items.find((item) => item.id === pickedId);

  const handleTry = (item: (typeof visual.items)[number]) => {
    if (solved) return;
    setPickedId(item.id);
    if (item.id === visual.correctId) {
      setSolved(true);
      onChoice?.(item.label);
    }
  };

  return (
    <div aria-label="Experiment lab: try each thing and watch what happens" className="flex flex-col items-center gap-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        {visual.items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => handleTry(item)}
            aria-label={item.label}
            aria-pressed={pickedId === item.id}
            className={cn(
              CHOICE_BUTTON,
              pickedId === item.id && (solved && item.id === visual.correctId
                ? "border-success bg-success-soft animate-pop"
                : "border-brand bg-brand-soft"),
            )}
          >
            <PictureGlyph kind={item.kind} />
            <span className="font-display text-sm font-extrabold">{item.label}</span>
          </button>
        ))}
      </div>
      <p aria-live="polite" className="min-h-8 max-w-md text-center font-display text-base font-bold text-ink">
        {picked ? `${picked.label}: ${picked.result}` : "Tap something to try it!"}
      </p>
    </div>
  );
}

function TenFrame({
  visual,
  onChoice,
  answerLocked,
}: {
  readonly visual: ActivityVisualTenFrame;
  readonly onChoice?: (value: string) => void;
  readonly answerLocked?: boolean;
}) {
  const [count, setCount] = useState(0);

  const handleCell = (index: number) => {
    const next = index < count ? index : index + 1;
    setCount(next);
  };

  return (
    <div aria-label="Ten-frame builder. Tap spaces to build your answer." className="flex flex-col items-center gap-4">
      <div className="grid grid-cols-5 gap-1 rounded-3xl border-2 border-accent-strong/40 bg-accent-soft/60 p-2 sm:gap-2 sm:p-4">
        {Array.from({ length: 10 }, (_, index) => {
          const filled = index < count;
          return (
            <button
              key={index}
              type="button"
              onClick={() => handleCell(index)}
              disabled={answerLocked}
              aria-label={filled ? `Filled counter ${index + 1}. Tap to remove from here` : `Empty space ${index + 1}. Tap to fill up to this space`}
              aria-pressed={filled}
              className={cn(
                "flex size-[clamp(28px,10vw,64px)] items-center justify-center rounded-2xl border-2 border-dashed border-border-strong bg-surface transition active:scale-95 focus-visible:shadow-focus focus-visible:outline-none sm:size-20",
                filled && "animate-pop border-solid border-success bg-success-soft",
              )}
            >
              {filled ? (
                visual.objectKind === "apple" ? <AppleGlyph /> : <StarGlyph />
              ) : (
                <span aria-hidden="true" className="font-display text-2xl font-extrabold text-muted">·</span>
              )}
            </button>
          );
        })}
      </div>
      <p aria-live="polite" className="font-display text-lg font-extrabold text-ink">
        Counters: <span className="text-brand-strong">{count}</span>
      </p>
      <button type="button" disabled={answerLocked} onClick={() => onChoice?.(String(count))}
        className="min-h-12 rounded-full bg-brand px-8 font-bold text-white focus-visible:outline-2 disabled:opacity-50">
        Check
      </button>
    </div>
  );
}

function CountRow({
  visual,
  onComplete,
}: {
  readonly visual: Extract<ActivityVisual, { type: "count" }>;
  readonly onComplete?: () => void;
}) {
  const { countOf, handleCount } = useCounting(visual.count);
  const handleTap = (index: number) => {
    const alreadyCounted = countOf.has(index);
    handleCount(index);
    if (!alreadyCounted && countingComplete(countOf.size + 1, visual.count)) {
      onComplete?.();
    }
  };
  return (
    <div className="flex max-w-md flex-wrap items-center justify-center gap-3 sm:gap-4">
      {Array.from({ length: visual.count }, (_, index) => (
        <CountableObject
          key={index}
          index={index}
          label={`${visual.objectLabel} ${index + 1}`}
          objectKind={visual.objectKind}
          countNumber={countOf.get(index)}
          onCount={handleTap}
        />
      ))}
    </div>
  );
}

function GroupsRow({
  visual,
  onComplete,
}: {
  readonly visual: Extract<ActivityVisual, { type: "groups" }>;
  readonly onComplete?: () => void;
}) {
  const total = visual.groups * visual.perGroup;
  const { countOf, handleCount } = useCounting(total);
  const handleTap = (index: number) => {
    const alreadyCounted = countOf.has(index);
    handleCount(index);
    if (!alreadyCounted && countingComplete(countOf.size + 1, total)) {
      onComplete?.();
    }
  };

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-stretch">
      {Array.from({ length: visual.groups }, (_, groupIndex) => {
        const start = groupIndex * visual.perGroup;
        return (
          <div
            key={groupIndex}
            className="rounded-3xl border-2 border-dashed border-accent-strong/30 bg-accent-soft/60 p-4"
          >
            <p className="mb-3 text-center font-display text-sm font-bold tracking-wide text-accent-strong uppercase">
              Group {groupIndex + 1}
            </p>
            <div className="flex gap-3">
              {Array.from({ length: visual.perGroup }, (_, slot) => {
                const index = start + slot;
                return (
                  <CountableObject
                    key={index}
                    index={index}
                    label={`${visual.objectLabel} ${index + 1}`}
                    objectKind={visual.objectKind}
                    countNumber={countOf.get(index)}
                    onCount={handleTap}
                  />
                );
              })}
            </div>
          </div>
        );
      })}
      <p className="self-center font-display text-lg font-bold text-ink-soft">
        {visual.groups} × {visual.perGroup} = ?
      </p>
    </div>
  );
}
