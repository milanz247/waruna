import { wedding } from "@/config/wedding";

function calendarDate(date: string) {
  return new Date(date).toISOString().replaceAll(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

function escapeText(value: string) {
  return value.replaceAll("\\", "\\\\").replaceAll("\n", "\\n").replaceAll(",", "\\,").replaceAll(";", "\\;");
}

export function GET() {
  const calendar = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Wedding Invitation//EN",
    "BEGIN:VEVENT",
    "UID:" + wedding.calendarUid,
    "DTSTAMP:" + wedding.calendarTimestamp,
    "DTSTART:" + calendarDate(wedding.start),
    "DTEND:" + calendarDate(wedding.end),
    "SUMMARY:" + escapeText("Wedding of " + wedding.couple.names),
    "DESCRIPTION:" + escapeText("Join us to celebrate the wedding of " + wedding.couple.names + "!"),
    "LOCATION:" + escapeText(wedding.venueHall + ", " + wedding.venueLocation),
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");

  return new Response(calendar, {
    headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": 'attachment; filename="Upeksha_and_Sam_Wedding.ics"' },
  });
}
