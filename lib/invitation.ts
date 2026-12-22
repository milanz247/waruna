import { wedding } from "@/config/wedding";

export type WeddingPhase = "before" | "today" | "after";

export const MAX_GUEST_NAME_LENGTH = 80;

export type SignedInvitation = { name: string; maxGuests: number; signature: string };

const localDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: wedding.timeZone,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function weddingPhase(now: number): WeddingPhase {
  if (now >= Date.parse(wedding.end)) return "after";
  return localDate.format(now) === wedding.date ? "today" : "before";
}

export function plainText(value: unknown, maxLength: number) {
  if (typeof value !== "string") return "";
  return Array.from(value.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g, " ").trim())
    .slice(0, maxLength).join("").trim();
}

export function normalizeGuestName(value: unknown, maxLength = MAX_GUEST_NAME_LENGTH) {
  return plainText(value, maxLength).replace(/\s+/g, " ").trim();
}

export function validateGuestNameInput(value: unknown): { ok: true; name: string } | { ok: false; error: "invalid" | "too_long" } {
  const cleaned = plainText(value, MAX_GUEST_NAME_LENGTH + 20).replace(/\s+/g, " ").trim();
  if (!cleaned || cleaned === "." || cleaned === ".." || /[\uD800-\uDFFF]/u.test(cleaned)) {
    return { ok: false, error: "invalid" };
  }
  if (Array.from(cleaned).length > MAX_GUEST_NAME_LENGTH) return { ok: false, error: "too_long" };
  return { ok: true, name: cleaned };
}

export function decodeGuestSlug(rawSlug: string) {
  if (typeof rawSlug !== "string" || !rawSlug) return "";
  let decoded = "";
  try {
    decoded = decodeURIComponent(rawSlug);
  } catch {
    return "";
  }
  const normalized = normalizeGuestName(decoded.replace(/-+/g, " "));
  if (!normalized || normalized === "." || normalized === "..") return "";
  return normalized;
}
