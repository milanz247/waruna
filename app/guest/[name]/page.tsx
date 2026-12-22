import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import WeddingInvitation from "@/components/invitation/experience";
import { images } from "@/config/images";
import { wedding } from "@/config/wedding";
import photos from "@/config/generated/photos.json";
import { decodeGuestSlug } from "@/lib/invitation";
import { verifyInvitation } from "@/lib/invitation-signature";
import { copy } from "@/locales";

type Props = Pick<PageProps<"/guest/[name]">, "params" | "searchParams">;

async function resolveGuest({ params, searchParams }: Props) {
  const [{ name }, { count, sig }] = await Promise.all([params, searchParams]);
  if (count === undefined && sig === undefined) return { name: decodeGuestSlug(name) };

  if (typeof count !== "string" || !/^\d+$/.test(count) || String(Number(count)) !== count) notFound();
  const maxGuests = Number(count);
  let invitation = verifyInvitation({ name, maxGuests, signature: sig });
  if (!invitation) {
    // Production can pass the encoded path segment for names with spaces or Sinhala characters.
    try {
      invitation = verifyInvitation({ name: decodeURIComponent(name), maxGuests, signature: sig });
    } catch {
      notFound();
    }
  }
  if (!invitation) notFound();

  return { name: invitation.name, invitation };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { name } = await resolveGuest(props);
  const title = name ? `${name} · ${wedding.couple.names}` : `${wedding.couple.names} | Eternal Romance`;
  const description = name
    ? `Dear ${name}, together with our families, ${wedding.couple.names} warmly invite you to celebrate our wedding on ${copy.en.overlayDate} at ${wedding.venueHall}, ${wedding.venueLocation}.`
    : `Celebrate the wedding of ${wedding.couple.bride} and ${wedding.couple.groom} on ${copy.en.overlayDate} at ${wedding.venueHall}, ${wedding.venueLocation}.`;

  return {
    title,
    description,
    robots: { index: false, follow: false },
    openGraph: {
      title,
      description,
      type: "website",
      images: [{
        url: images.sharing,
        width: 1200,
        height: 630,
        alt: `Illustrated wedding invitation for ${wedding.couple.names}`,
      }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [images.sharing],
    },
  };
}

async function PersonalizedInvitation(props: Props) {
  const { name, invitation } = await resolveGuest(props);
  return <WeddingInvitation photos={photos} initialGuest={name} signedInvitation={invitation} />;
}

export default function GuestInvitationPage(props: Props) {
  return (
    <Suspense fallback={<div className="invitation-loading" aria-busy="true" />}>
      <PersonalizedInvitation {...props} />
    </Suspense>
  );
}
