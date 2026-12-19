import type { Metadata } from "next";
import { Suspense } from "react";
import WeddingInvitation from "@/components/invitation/experience";
import { images } from "@/config/images";
import { wedding } from "@/config/wedding";
import photos from "@/config/generated/photos.json";
import { decodeGuestSlug } from "@/lib/invitation";
import { copy } from "@/locales";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ name: string }>;
}): Promise<Metadata> {
  const { name } = await params;
  const guest = decodeGuestSlug(name);
  const title = guest ? `${guest} · ${wedding.couple.names}` : `${wedding.couple.names} | Eternal Romance`;
  const description = guest
    ? `Dear ${guest}, together with our families, ${wedding.couple.names} warmly invite you to celebrate our wedding on ${copy.en.overlayDate} at ${wedding.venueHall}, ${wedding.venueLocation}.`
    : `Celebrate the wedding of ${wedding.couple.bride} and ${wedding.couple.groom} on ${copy.en.overlayDate} at ${wedding.venueHall}, ${wedding.venueLocation}.`;

  return {
    title,
    description,
    robots: {
      index: false,
      follow: false,
    },
    openGraph: {
      title,
      description,
      type: "website",
      images: [
        {
          url: images.sharing,
          width: 1200,
          height: 630,
          alt: `Illustrated wedding invitation for ${wedding.couple.names}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [images.sharing],
    },
  };
}

async function PersonalizedInvitation({
  params,
}: Pick<PageProps<"/guest/[name]">, "params">) {
  const { name } = await params;
  const guest = decodeGuestSlug(name);
  return <WeddingInvitation photos={photos} initialGuest={guest} />;
}

export default function GuestInvitationPage(props: PageProps<"/guest/[name]">) {
  return (
    <Suspense fallback={<div className="invitation-loading" aria-busy="true" />}>
      <PersonalizedInvitation params={props.params} />
    </Suspense>
  );
}
