import { wedding } from "@/config/wedding";
import { validateGuest } from "@/lib/rsvp";

type Guest = NonNullable<ReturnType<typeof validateGuest>>;

function sheetsEndpoint(value?: string) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.origin === "https://script.google.com" &&
      /^\/macros\/s\/[\w-]+\/exec\/?$/.test(url.pathname) ? url : null;
  } catch {
    return null;
  }
}

async function sendEmail(guest: Guest, key: string) {
  const result = await fetch(wedding.rsvp.web3formsEndpoint, {
    method: "POST",
    signal: AbortSignal.timeout(12000),
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      ...guest,
      access_key: key,
      subject: "New Wedding RSVP Confirmation!",
      from_name: wedding.couple.names + " Wedding Site",
    }),
  });
  if (!result.ok) return "HTTP " + result.status;
  const confirmation = await result.json().catch(() => null);
  return confirmation?.success === true ? null : "submission rejected";
}

async function saveToSheet(guest: Guest, endpoint: URL) {
  const result = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=UTF-8" },
    // Keep the old webhook's count column populated until its Apps Script is updated.
    body: JSON.stringify({
      ...guest,
      "RSVP Language": guest.Language,
      Language: String(guest["Guest Count"]),
    }),
    signal: AbortSignal.timeout(10000),
  });
  if (!result.ok) return "HTTP " + result.status;
  // A sign-in page can come back as HTTP 200 when the Apps Script is private.
  if (result.headers.get("content-type")?.includes("text/html")) {
    return "unexpected HTML response";
  }
  const confirmation: unknown = await result.json().catch(() => null);
  if (confirmation && typeof confirmation === "object" && (
    ("success" in confirmation && confirmation.success === false) ||
    ("status" in confirmation && confirmation.status === "error")
  )) return "submission rejected";
  return null;
}

async function attempt(destination: string, send: () => Promise<string | null>) {
  let failure;
  try {
    failure = await send();
  } catch (error) {
    failure = error instanceof Error && error.name === "TimeoutError" ? "request timed out" : "request failed";
  }
  if (failure) console.error(`RSVP ${destination}: ${failure}`);
  return failure === null;
}

export async function POST(request: Request) {
  const guest = validateGuest(await request.json().catch(() => null));
  if (!guest) return Response.json({ success: false }, { status: 400 });

  const key = process.env.WEB3FORMS_ACCESS_KEY;
  const sheet = sheetsEndpoint(process.env.GOOGLE_SHEETS_WEBHOOK_URL);
  if (!sheet) console.error("RSVP Google Sheets: set GOOGLE_SHEETS_WEBHOOK_URL to the Apps Script /exec URL");
  if (!key) console.error("RSVP Web3Forms: missing WEB3FORMS_ACCESS_KEY");
  if (!key && !sheet) return Response.json({ success: false }, { status: 503 });

  // Attempt each independently so a failure in one service does not block the other.
  const [emailSent, sheetSaved] = await Promise.all([
    key ? attempt("Web3Forms", () => sendEmail(guest, key)) : false,
    sheet ? attempt("Google Sheets", () => saveToSheet(guest, sheet)) : false,
  ]);
  const success = emailSent || sheetSaved;
  return Response.json({ success }, { status: success ? 200 : 502 });
}
