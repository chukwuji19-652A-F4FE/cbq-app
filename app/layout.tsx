import type React from "react";
import type { Metadata, Viewport } from "next";
import { Fredoka, Nunito } from "next/font/google";
import { AppWrapper } from "@/components/app-wrapper";
import "./globals.css";

const fredoka = Fredoka({
  subsets: ["latin"],
  variable: "--font-fredoka",
  weight: ["500", "600", "700"],
});
const nunito = Nunito({
  subsets: ["latin"],
  variable: "--font-nunito",
});

export const metadata: Metadata = {
  title: "CBQ - Children's Bible Quiz",
  description:
    "Explore all 66 books of the Bible with a fun, read-aloud quiz for kids. Answer questions chapter by chapter, enjoy celebration animations and music, and earn stars.",
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  },
  openGraph: {
    title: "CBQ - Children's Bible Quiz",
    description:
      "Explore all 66 books of the Bible with a fun, read-aloud quiz for kids. Answer questions chapter by chapter, enjoy celebration animations and music, and earn stars.",
    images: [{ url: "/logo.svg", width: 512, height: 512, alt: "CBQ logo" }],
  },
    generator: 'v0.app'
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#e6f4ff",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fredoka.variable} ${nunito.variable} bg-background`}
    >
      <body>
        <AppWrapper>{children}</AppWrapper>
      </body>
    </html>
  );
}
