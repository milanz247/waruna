import { wedding } from "@/config/wedding";
import { plainText } from "@/lib/invitation";

export async function POST(request: Request) {
  if (!wedding.invitation.guestbook) return new Response(null, { status: 404 });

  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) {
    return Response.json({ success: false }, { status: 403 });
  }

  const raw = await request.text();
  if (raw.length > 5000) return Response.json({ success: false }, { status: 413 });
  const fields = parseFields(raw);
  if (!fields) return Response.json({ success: false }, { status: 400 });
  if (fields.website) return Response.json({ success: true });

  const name = plainText(fields.name, 80);
  const wish = plainText(fields.wish, 500);
  if (!name || !wish || (fields.language !== "en" && fields.language !== "si")) {
    return Response.json({ success: false }, { status: 400 });
  }

  const key = process.env.GUESTBOOK_WEB3FORMS_ACCESS_KEY || process.env.WEB3FORMS_ACCESS_KEY;
  if (!key) return Response.json({ success: false }, { status: 503 });

  try {
    const response = await fetch(wedding.rsvp.web3formsEndpoint, {
      method: "POST",
      signal: AbortSignal.timeout(12000),
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: key,
        subject: "Guestbook wish awaiting review",
        from_name: `${wedding.couple.names} Wedding Guestbook`,
        "Guest Name": name,
        "Wedding Wish": wish,
        Language: fields.language,
      }),
    });
    if (response.ok && (await response.json()).success) return Response.json({ success: true });
  } catch {
    // Incoming wishes stay private even when the email service is unavailable.
  }
  return Response.json({ success: false }, { status: 502 });
}

function parseFields(raw: string): Record<string, unknown> | null {
  try {
    const data: unknown = JSON.parse(raw);
    return data && typeof data === "object" && !Array.isArray(data) ? data as Record<string, unknown> : null;
  } catch {
    return null;
  }
}
