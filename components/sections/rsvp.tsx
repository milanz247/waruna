"use client";

import { useRef, useState, type FormEvent } from "react";
import type { SignedInvitation } from "@/lib/invitation";
import { copy } from "@/locales";
import { wedding, type Language } from "@/config/wedding";
import { Icon, SectionHeading } from "@/components/ui/stationery";

type RsvpProps = {
  language: Language;
  guestName?: string;
  signedInvitation?: SignedInvitation;
};

export default function WeddingRsvp({
  language,
  guestName = "",
  signedInvitation,
}: RsvpProps) {
  const t = copy[language];
  const maxGuests = signedInvitation?.maxGuests ?? wedding.rsvp.unsignedGuestLimit;
  const [editedName, setEditedName] = useState<string>();
  const nameIsPersonalized = Boolean(guestName);
  const [participation, setParticipation] = useState("");
  const [attendingCount, setAttendingCount] = useState(1);
  const declined = participation === "Not Participate";
  const guestCount = declined ? 0 : attendingCount;
  const guestCounts = declined ? [0] : Array.from({ length: maxGuests }, (_, index) => index + 1);
  const formRef = useRef<HTMLFormElement>(null);
  const submitting = useRef(false);
  const [state, setState] = useState<"idle" | "sending" | "success" | "rsvpError" | "networkError">("idle");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    submitting.current = true;
    setState("sending");

    const guest = Object.fromEntries(new FormData(event.currentTarget));
    try {
      const response = await fetch(wedding.rsvp.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          ...guest,
          "Guest Count": guestCount,
          Language: language,
          invitation: signedInvitation,
        }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || !result?.success) {
        setState("rsvpError");
        return;
      }

      setState("success");
    } catch {
      setState("networkError");
    } finally {
      submitting.current = false;
    }
  }

  function openWhatsApp(phone: string) {
    if (!formRef.current) return;

    const fields = new FormData(formRef.current);
    const name = String(fields.get("Guest Name") ?? "").trim();
    const status = String(fields.get("Participation Status") ?? "");
    const greetings = String(fields.get("Greetings Message") ?? "").trim();
    const message = [
      `Wedding RSVP - ${wedding.couple.names} (${copy.en.overlayDate})`,
      "Guest Name: " + (name || "(Not entered yet)"),
      "Status: " + (status || "(Not selected yet)"),
      "Guest Count: " + guestCount,
    ];
    if (greetings) message.push("Greetings: " + greetings);

    window.open("https://wa.me/" + phone + "?text=" + encodeURIComponent(message.join("\n")), "_blank", "noopener,noreferrer");
  }

  return (
    <section id="rsvp" className="section rsvp-section" data-reveal>
      <div className="rsvp-card">
        <SectionHeading title={t.rsvpTitle} subtitle={t.rsvpSubtitle}><p>{t.rsvpDescription}</p></SectionHeading>

        {state === "success" ? (
          <div role="status" className="rsvp-success">
            <span className="ornament-icon"><Icon name="check" /></span>
            <h3>{t.thanks}</h3>
            <p>{t.rsvpSuccess}</p>
          </div>
        ) : (
          <form ref={formRef} onSubmit={handleSubmit} className="rsvp-form">
            <div>
              <label htmlFor="guestName">{t.guestName}</label>
              <input id="guestName" name="Guest Name"
                value={editedName ?? guestName}
                onChange={(event) => setEditedName(event.currentTarget.value)}
                aria-describedby={nameIsPersonalized ? "rsvp-invited-name" : undefined}
                autoComplete="name"
                maxLength={150} pattern=".*\S.*" required placeholder={t.guestPlaceholder} />
              {nameIsPersonalized && <p id="rsvp-invited-name" className="invite-field-hint">{t.invitedNameHint}</p>}
            </div>
            <div className="rsvp-attendance">
              <div className="rsvp-attendance-fields">
                <div>
                  <label htmlFor="participation">{t.participation}</label>
                  <select id="participation" name="Participation Status" required value={participation}
                    onChange={(event) => setParticipation(event.currentTarget.value)}>
                    <option value="" disabled>{t.choose}</option>
                    <option value="Participate">{t.accept}</option>
                    <option value="Not Participate">{t.decline}</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="guest-count">{t.guestCount}</label>
                  <select id="guest-count" name="Guest Count" value={guestCount} disabled={declined}
                    aria-describedby="rsvp-guest-count-hint"
                    onChange={(event) => setAttendingCount(Number(event.currentTarget.value))}>
                    {guestCounts.map((count) => <option key={count} value={count}>{count}</option>)}
                  </select>
                </div>
              </div>
              <p id="rsvp-guest-count-hint" className="rsvp-count-hint">{t.guestCountHint} {t.maxInvitedGuests(maxGuests)}</p>
            </div>
            <div>
              <label htmlFor="greetings">{t.greetings}</label>
              <textarea id="greetings" name="Greetings Message" rows={4} maxLength={3000} placeholder={t.greetingsPlaceholder} />
            </div>

            {(state === "rsvpError" || state === "networkError") && (
              <p role="alert" className="rsvp-error">{t[state]}</p>
            )}
            <button type="submit" disabled={state === "sending"} className="button button-primary rsvp-submit">
              <Icon name="mail" />
              {state === "sending" ? t.sending : t.send}
            </button>

            <div className="rsvp-alternatives">
              <p>{t.whatsappHint}</p>
              <div>
                {wedding.contacts.map((contact, index) => (
                  <button key={contact.name} type="button" onClick={() => openWhatsApp(contact.whatsapp)}
                    aria-label={t.whatsapp[index]} className="button button-outline">
                    <Icon name="whatsapp" />
                    {contact.name}
                  </button>
                ))}
              </div>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
