import type { Metadata } from "next";
import { Suspense } from "react";
import GuestInviteGenerator from "@/components/invitation/guest-invite-generator";
import OrganizerLoginForm from "@/components/invitation/organizer-login-form";
import { wedding } from "@/config/wedding";
import { resolveProductionOrigin } from "@/lib/invitation";
import { isOrganizerAuthEnabled, isOrganizerAuthenticated } from "@/lib/organizer-auth";

export const metadata: Metadata = {
  title: `Invite a Guest | ${wedding.couple.names}`,
  description: "Organizer tool to generate personalized wedding invitation links.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

async function InviteGuestGate() {
  const authEnabled = isOrganizerAuthEnabled();
  const authenticated = await isOrganizerAuthenticated();

  if (!authenticated) {
    return <OrganizerLoginForm />;
  }

  return (
    <GuestInviteGenerator
      productionUrl={resolveProductionOrigin()}
      authEnabled={authEnabled}
    />
  );
}

export default function InviteGuestPage() {
  return (
    <Suspense fallback={<main className="invite-generator-page" aria-busy="true" />}>
      <InviteGuestGate />
    </Suspense>
  );
}
