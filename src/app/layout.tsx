
import type { Metadata } from "next";
import "./globals.css";

const siteUrl = "https://mocker-ai-interview.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),

  title: "MOCKER AI | Your Next Interview. Your Best Performance.",

  description:
    "Practice real-world interviews with an intelligent AI interviewer. Improve your answers, build confidence and prepare for your dream job.",

  applicationName: "MOCKER AI",

  icons: {
    icon: "/images/logo.png",
    shortcut: "/images/logo.png",
    apple: "/images/logo.png",
  },

  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "MOCKER AI",
    title: "MOCKER AI | Your Next Interview. Your Best Performance.",
    description:
      "Practice real-world interviews with an intelligent AI interviewer. Improve your answers, build confidence and prepare for your dream job.",
    images: [
      {
        url: "/images/logo.png",
        width: 1200,
        height: 630,
        alt: "MOCKER AI Logo",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "MOCKER AI | Your Next Interview. Your Best Performance.",
    description:
      "Practice real-world interviews with an intelligent AI interviewer. Improve your answers, build confidence and prepare for your dream job.",
    images: ["/images/logo.png"],
  },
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
