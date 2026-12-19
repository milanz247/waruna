import type { CSSProperties } from "react";
import { images } from "@/config/images";
import type { Metadata, Viewport } from "next";
import { copy } from "@/locales";
import { theme } from "@/config/theme";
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

export const viewport: Viewport = { viewportFit: "cover", themeColor: theme.colors.ivory };

const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL || process.env.SITE_URL;
const metadataBase = new URL(
  configuredSiteUrl || (productionHost ? `https://${productionHost}` : process.env.NODE_ENV === "production" ? wedding.siteUrl : "http://localhost:3000"),
);
const title = `${wedding.couple.names} | Eternal Romance`;
const description = `Celebrate the wedding of ${wedding.couple.bride} and ${wedding.couple.groom} on ${copy.en.overlayDate} at ${wedding.venueHall}, ${wedding.venueLocation}.`;

export const metadata: Metadata = {
  metadataBase,
  referrer: "no-referrer",
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: {
    title,
    description,
    url: "/",
    type: "website",
    images: [{ url: images.sharing, width: 1200, height: 630, alt: "Illustrated wedding invitation for " + wedding.couple.names }],
  },
  twitter: { card: "summary_large_image", title, description, images: [images.sharing] },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={[script.variable, body.variable, serif.variable, sinhala.variable].join(" ")}>
      <body style={{ "--paper-texture": `url(${images.artwork.paper})` } as CSSProperties}>{children}</body>
    </html>
  );
}
