import type { Metadata } from "next";
import { copy, wedding } from "./wedding-content";
import "./globals.css";

export const metadata: Metadata = {
  title: wedding.couple.names + " | Wedding Invitation",
  description: `Celebrate the wedding of ${wedding.couple.bride} and ${wedding.couple.groom} on ${copy.en.overlayDate} at ${wedding.venue}, Battaramulla.`,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
