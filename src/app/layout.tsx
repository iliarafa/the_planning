import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "The Planning — Benchmark Generator",
  description: "Generate LLM benchmarks across Claude, Grok, and Gemini.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
