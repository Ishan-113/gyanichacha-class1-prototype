"use client";

import type { ReactNode } from "react";

export function AppFrame({
  children,
  tone = "default",
}: {
  children: ReactNode;
  tone?: "default" | "math" | "english" | "evs" | "hindi";
}) {
  const toneClass =
    tone === "math"
      ? "from-[#fff3d6] via-[#fffaf2] to-[#e9f7ff]"
      : tone === "english"
      ? "from-[#eef7ff] via-[#fffaf2] to-[#fff0e8]"
      : tone === "evs"
      ? "from-[#edf9ef] via-[#fffaf2] to-[#fff6dc]"
      : tone === "hindi"
      ? "from-[#fff0f3] via-[#fffaf2] to-[#f2f0ff]"
      : "from-[#fff6e6] via-[#fffaf2] to-[#eef6ff]";
  return (
    <div className={`min-h-screen bg-gradient-to-b ${toneClass}`}>
      <div className="mx-auto w-full max-w-7xl px-4 py-4 sm:px-6 sm:py-6">{children}</div>
    </div>
  );
}
