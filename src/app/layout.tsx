import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GyaniChacha — Math Adventure | Class 1 Prototype",
  description:
    "A voice-first, gamified Math Adventure prototype for Class 1: count with GyaniChacha, explore numbers, and discover 2 × 2 — by speaking or tapping.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-canvas font-sans text-ink">
        {children}
      </body>
    </html>
  );
}
