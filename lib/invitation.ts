import { shortDate, wedding, weddingDay } from "@/config/wedding";

export type WeddingPhase = "before" | "today" | "after";

export const MAX_GUEST_NAME_LENGTH = 80;

const localDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: wedding.timeZone,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const formattedWeddingDate = new Intl.DateTimeFormat("en-GB", shortDate).format(weddingDay);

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

export function validateGuestNameInput(value: string): { ok: true; name: string } | { ok: false; error: "empty" | "too_long" | "invalid" } {
  const cleaned = plainText(value, MAX_GUEST_NAME_LENGTH + 20).replace(/\s+/g, " ").trim();
  if (!cleaned) return { ok: false, error: "empty" };
  if (Array.from(cleaned).length > MAX_GUEST_NAME_LENGTH) return { ok: false, error: "too_long" };
  if (!encodeGuestSlug(cleaned)) return { ok: false, error: "invalid" };
  return { ok: true, name: cleaned };
}

export function encodeGuestSlug(value: string) {
  const normalized = normalizeGuestName(value).replace(/\//g, " ").replace(/\s+/g, " ").trim();
  if (!normalized || normalized === "." || normalized === "..") return "";
  const slug = normalized.replace(/\s+/g, "-");
  if (!slug || slug === "." || slug === "..") return "";
  return encodeURIComponent(slug);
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

export function resolveProductionOrigin() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL || process.env.SITE_URL;
  const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const raw = configured || (vercelHost ? `https://${vercelHost}` : wedding.siteUrl);
  return raw.replace(/\/+$/, "");
}

export function buildPersonalizedInvitationUrl(baseUrl: string, guestName: string) {
  const slug = encodeGuestSlug(guestName);
  if (!slug) return "";
  return `${baseUrl.replace(/\/+$/, "")}/guest/${slug}`;
}

export function buildInvitationShareMessage(guestName: string, invitationUrl: string) {
  return [
    `Dear ${guestName},`,
    "",
    "Together with our families, we warmly invite you to celebrate our wedding.",
    "",
    wedding.couple.names,
    "",
    formattedWeddingDate,
    "",
    `${wedding.venueHall}, ${wedding.venueLocation}`,
    "",
    "Your personalized invitation:",
    invitationUrl,
    "",
    "We look forward to celebrating this beautiful day with you.",
    "",
    "With love,",
    wedding.couple.names,
  ].join("\n");
}

export function buildWhatsAppShareUrl(message: string) {
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}
