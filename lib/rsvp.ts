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
  return { "Guest Name": name.trim(), "Participation Status": status, "Greetings Message": message.trim(), Language: language };
}
