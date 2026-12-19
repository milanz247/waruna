import { after } from "next/server";
import { wedding } from "@/config/wedding";
import { validateGuest } from "@/lib/rsvp";

export async function POST(request: Request) {
  const guest = validateGuest(await request.json().catch(() => null));
  if (!guest) return Response.json({ success: false }, { status: 400 });
  const key = process.env.WEB3FORMS_ACCESS_KEY;
  const backup = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
  if (!key || !backup) return Response.json({ success: false }, { status: 503 });

  try {
    const result = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      signal: AbortSignal.timeout(12000),
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ ...guest, access_key: key, subject: "New Wedding RSVP Confirmation!", from_name: wedding.couple.names + " Wedding Site" }),
    });
    if (!result.ok || !(await result.json()).success) throw new Error();
  } catch {
    return Response.json({ success: false }, { status: 502 });
  }

  after(async () => {
    try {
      const result = await fetch(backup, { method: "POST", body: JSON.stringify(guest), signal: AbortSignal.timeout(10000) });
      if (!result.ok) throw new Error();
    } catch {
      console.error("Google Sheets RSVP backup failed");
    }
  });
  return Response.json({ success: true });
}
