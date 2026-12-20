import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GyaniChacha | Class 1 Learning Prototype",
  description:
    "Learn maths, English, Hindi and the world around us with GyaniChacha. Listen, tap and practise at your own pace.",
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
