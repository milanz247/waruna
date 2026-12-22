"use server";

import { DEFAULT_PRODUCTION_URL } from "@/config/wedding";
import { validateGuestNameInput } from "@/lib/invitation";
import { isInvitationGuestCount, signInvitation } from "@/lib/invitation-signature";

export type InvitationLinkState = { url?: string; error?: string };

export async function generateInvitationAction(formData: FormData): Promise<InvitationLinkState> {
  const guest = validateGuestNameInput(formData.get("guestName"));
  if (!guest.ok) {
    return { error: guest.error === "too_long"
      ? "Enter a name of 80 characters or fewer."
      : "Enter a valid guest or family name." };
  }

  const maxGuests = Number(formData.get("maxGuests"));
  if (!isInvitationGuestCount(maxGuests)) return { error: "Choose a valid number of guests." };

  const signature = signInvitation(guest.name, maxGuests);
  if (!signature) return { error: "Invitation signing is unavailable. Set INVITE_TOKEN_SECRET." };

  return { url: `${DEFAULT_PRODUCTION_URL}/guest/${encodeURIComponent(guest.name)}?count=${maxGuests}&sig=${signature}` };
}
