import type { Metadata, Viewport } from "next";
import { copy } from "@/locales";
import { wedding } from "@/config/wedding";
import localFont from "next/font/local";
import "./globals.css";

const script = localFont({ src: "../public/fonts/pinyon-script-latin-400-normal.woff2", variable: "--script" });
const body = localFont({ src: "../public/fonts/jost-latin-wght-normal.woff2", variable: "--body", weight: "100 900" });
const serif = localFont({ src: [
  { path: "../public/fonts/cormorant-garamond-latin-wght-normal.woff2", weight: "300 700" },
  { path: "../public/fonts/cormorant-garamond-latin-wght-italic.woff2", weight: "300 700", style: "italic" },
], variable: "--heading" });
const sinhala = localFont({ src: "../public/fonts/noto-serif-sinhala-sinhala-wght-normal.woff2", variable: "--sinhala", weight: "100 900", preload: false });

export const viewport: Viewport = { viewportFit: "cover", themeColor: "#FCF8F2" };

export const metadata: Metadata = {
  referrer: "no-referrer",
  title: wedding.couple.names + " | Eternal Romance",
  description: `Celebrate the wedding of ${wedding.couple.bride} and ${wedding.couple.groom} on ${copy.en.overlayDate} at ${wedding.venue}, Battaramulla.`,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={[script.variable, body.variable, serif.variable, sinhala.variable].join(" ")}>
      <body>{children}</body>
    </html>
  );
}
