import { wedding } from "@/config/wedding";
import { verifyInvitation } from "@/lib/invitation-signature";

export function validateGuest(input: unknown) {
  if (!input || typeof input !== "object") return null;
  const data = input as Record<string, unknown>;
  const name = data["Guest Name"];
  const status = data["Participation Status"];
  const message = data["Greetings Message"] ?? "";
  const language = data.Language;
  if (typeof name !== "string" || !name.trim() || name.length > 150 ||
      typeof message !== "string" || message.length > 3000 ||
      (status !== "Participate" && status !== "Not Participate") ||
      (language !== "en" && language !== "si")) return null;

  const signedInvitation = data.invitation;
  const invitation = signedInvitation === undefined ? null : verifyInvitation(signedInvitation);
  if (signedInvitation !== undefined && !invitation) return null;
  const maxGuests = invitation?.maxGuests ?? wedding.rsvp.unsignedGuestLimit;

  // An older invitation tab may submit without a count.
  const rawCount = data["Guest Count"];
  const count = rawCount === undefined ? (status === "Participate" ? 1 : 0)
    : typeof rawCount === "number" ? rawCount
      : typeof rawCount === "string" && /^\d+$/.test(rawCount) ? Number(rawCount) : NaN;
  if (!Number.isInteger(count) || (status === "Participate"
    ? count < 1 || count > maxGuests
    : count !== 0)) return null;

  return {
    "Guest Name": name.trim(),
    "Participation Status": status,
    "Greetings Message": message.trim(),
    Language: language,
    "Maximum Invited Guests": maxGuests,
    "Guest Count": count,
    "Confirmed Attending Guest Count": count,
    "Submission Timestamp": new Date().toISOString(),
  };
}
