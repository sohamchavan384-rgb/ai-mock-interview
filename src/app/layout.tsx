
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "INTERVIEW.AI | Your Next Interview. Your Best Performance.",
  description:
    "Practice real-world interviews with an intelligent AI interviewer. Improve your answers, build confidence and prepare for your dream job.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
