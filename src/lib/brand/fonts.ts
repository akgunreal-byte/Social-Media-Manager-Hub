// src/lib/brand/fonts.ts
import { Inter, Space_Grotesk } from "next/font/google";

/**
 * Typography system
 * - Titles / headings / section headers: Space Grotesk (bold)
 * - Subtitles / subheadings / body: Inter (regular)
 * - Quotes / captions: Inter (italic via CSS)
 *
 * Usage (App Router):
 * 1) Import in app/layout.tsx and apply variables to <html> className
 *    import { inter, spaceGrotesk } from '@/lib/brand/fonts';
 *    <html className={`${inter.variable} ${spaceGrotesk.variable}`}>...
 */

export const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
  // Inter supports many weights; we keep a sane set for UI.
  weight: ["300", "400", "500", "600", "700"],
});

export const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-spacegrotesk",
  // Bold headings
  weight: ["600", "700"],
});
