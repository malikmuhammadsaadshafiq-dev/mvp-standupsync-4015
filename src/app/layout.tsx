import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "StandupSync - Async Daily Standups",
  description: "Voice-first async standup tool with AI transcription and blocker detection",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-bg-base text-text-primary">
        {children}
      </body>
    </html>
  );
}