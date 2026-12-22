import type { Metadata } from "next";
import GuestInviteGenerator from "@/components/invitation/guest-invite-generator";
import { wedding } from "@/config/wedding";

export const metadata: Metadata = {
  title: `Invite a Guest | ${wedding.couple.names}`,
  description: "Generate personalized wedding invitation links.",
  robots: { index: false, follow: false, nocache: true },
};

export default function InviteGuestPage() {
  return <GuestInviteGenerator />;
}
