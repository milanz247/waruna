import { wedding } from "@/config/wedding";

export type WeddingPhase = "before" | "today" | "after";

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
