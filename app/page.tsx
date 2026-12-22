import type { Metadata } from "next";
import WeddingInvitation from "@/components/invitation/experience";
import photos from "@/config/generated/photos.json";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return <WeddingInvitation photos={photos} />;
}
