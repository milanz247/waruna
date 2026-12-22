import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { wedding } from "@/config/wedding";
import { validateGuestNameInput, type SignedInvitation } from "@/lib/invitation";

export function isInvitationGuestCount(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) &&
    value >= 1 && value <= wedding.rsvp.maxGuestCount;
}

export function signInvitation(name: string, maxGuests: number) {
  const secret = process.env.INVITE_TOKEN_SECRET?.trim();
  if (!secret || Buffer.byteLength(secret) < 32) return null;

  return createHmac("sha256", secret)
    .update(JSON.stringify(["wedding-invitation:v1", name, maxGuests]))
    .digest()
    .subarray(0, 16)
    .toString("base64url");
}

export function verifyInvitation(input: unknown): SignedInvitation | null {
  if (!input || typeof input !== "object") return null;
  const { name, maxGuests, signature } = input as Partial<SignedInvitation>;
  if (typeof name !== "string" || !isInvitationGuestCount(maxGuests) ||
      typeof signature !== "string" || !/^[A-Za-z0-9_-]{22}$/.test(signature) ||
      signature.length !== 22) return null;

  const guest = validateGuestNameInput(name);
  if (!guest.ok || guest.name !== name) return null;

  const expected = signInvitation(name, maxGuests);
  return expected && timingSafeEqual(Buffer.from(signature), Buffer.from(expected))
    ? { name, maxGuests, signature } : null;
}
