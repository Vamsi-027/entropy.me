import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Entropy.me — Navigate Your Timeline",
  description: "A timeline-based self-reflection assistant powered by Supermemory Local.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} h-full antialiased`}
    >
      <body
        data-gramm="false"
        data-enable-grammarly="false"
        className="h-full bg-[#F5F5F5] text-[#171717] antialiased"
      >
        {children}
      </body>
    </html>
  );
}
