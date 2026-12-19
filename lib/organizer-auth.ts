import "server-only";

import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ORGANIZER_COOKIE_NAME = "us_organizer_session";
export const ORGANIZER_SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

export function getConfiguredOrganizerPassword() {
  return (process.env.INVITE_GUEST_PASSWORD ?? "").trim();
}

export function isOrganizerAuthEnabled() {
  return getConfiguredOrganizerPassword().length > 0;
}

function getSigningKey() {
  const secret = (process.env.INVITE_SESSION_SECRET ?? "").trim() || getConfiguredOrganizerPassword();
  return createHash("sha256").update(`upeksha-sam-organizer:${secret}`).digest();
}

function digestValue(value: string) {
  return createHash("sha256").update(value, "utf8").digest();
}

export function verifyOrganizerPassword(candidate: string) {
  const expected = getConfiguredOrganizerPassword();
  if (!expected || !candidate) return false;
  return timingSafeEqual(digestValue(candidate), digestValue(expected));
}

export function createOrganizerSessionToken() {
  const expiresAt = Date.now() + ORGANIZER_SESSION_MAX_AGE_SECONDS * 1000;
  const signature = createHmac("sha256", getSigningKey()).update(String(expiresAt)).digest("hex");
  return `${expiresAt}.${signature}`;
}

export function verifyOrganizerSessionToken(token?: string) {
  if (!isOrganizerAuthEnabled()) return true;
  if (!token) return false;

  const parts = token.split(".");
  if (parts.length !== 2) return false;

  const [rawExpiry, providedSignature] = parts;
  const expiresAt = Number(rawExpiry);
  if (!Number.isFinite(expiresAt) || expiresAt <= Date.now()) return false;

  const expectedSignature = createHmac("sha256", getSigningKey()).update(rawExpiry).digest("hex");
  const providedBuffer = Buffer.from(providedSignature, "utf8");
  const expectedBuffer = Buffer.from(expectedSignature, "utf8");
  if (providedBuffer.length !== expectedBuffer.length) return false;

  return timingSafeEqual(providedBuffer, expectedBuffer);
}

export async function isOrganizerAuthenticated() {
  const cookieStore = await cookies();
  if (!isOrganizerAuthEnabled()) return true;
  return verifyOrganizerSessionToken(cookieStore.get(ORGANIZER_COOKIE_NAME)?.value);
}
