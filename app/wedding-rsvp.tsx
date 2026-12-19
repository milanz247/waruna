"use client";

import Script from "next/script";
import { useRef, useState, type FormEvent } from "react";
import { copy, wedding, type Language } from "./wedding-content";
import { Icon, SectionHeading } from "./wedding-ui";

const WEB3FORMS_URL = "https://api.web3forms.com/submit";
const GOOGLE_SHEETS_URL = "https://script.google.com/macros/s/AKfycbwr_u70SbZFi3wCnJM8mAaSmXYFY1TG5nxi_cHjVDE7CPBajMjfm4DRQYYHwQsGlFeObg/exec";

type ConfettiWindow = Window & {
  confetti?: (options: { particleCount: number; spread: number; origin: { y: number }; colors: string[]; scalar: number }) => void;
};

export default function WeddingRsvp({ language }: { language: Language }) {
  const t = copy[language];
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
      const response = await fetch(WEB3FORMS_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          ...guest,
          Language: language,
          access_key: "d0ae00f2-d902-4fd5-a97b-add7af7d9036",
          subject: "New Wedding RSVP Confirmation!",
          from_name: wedding.couple.names + " Wedding Site",
        }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || !result?.success) {
        setState("rsvpError");
        return;
      }

      setState("success");
      // Apps Script can parse the JSON body from e.postData.contents.
      void fetch(GOOGLE_SHEETS_URL, {
        method: "POST",
        mode: "no-cors",
        keepalive: true,
        body: JSON.stringify({ ...guest, Language: language }),
      }).catch(() => console.error("Google Sheets RSVP backup failed"));
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        (window as ConfettiWindow).confetti?.({ particleCount: 25, spread: 50, origin: { y: 0.65 }, colors: ["#C6A36A", "#E8DDCF", "#74806B"], scalar: 0.75 });
      }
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
    ];
    if (greetings) message.push("Greetings: " + greetings);

    window.open("https://wa.me/" + phone + "?text=" + encodeURIComponent(message.join("\n")), "_blank", "noopener,noreferrer");
  }

  return (
    <section id="rsvp" className="section rsvp-section" data-reveal>
      <Script src="https://cdn.jsdelivr.net/npm/canvas-confetti@1.6.0/dist/confetti.browser.min.js" strategy="lazyOnload" />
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
              <input id="guestName" name="Guest Name" autoComplete="name" required placeholder={t.guestPlaceholder} />
            </div>
            <div>
              <label htmlFor="participation">{t.participation}</label>
              <select id="participation" name="Participation Status" required defaultValue="">
                <option value="" disabled>{t.choose}</option>
                <option value="Participate">{t.accept}</option>
                <option value="Not Participate">{t.decline}</option>
              </select>
            </div>
            <div>
              <label htmlFor="greetings">{t.greetings}</label>
              <textarea id="greetings" name="Greetings Message" rows={4} placeholder={t.greetingsPlaceholder} />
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
                  <button key={contact.name} type="button" onClick={() => openWhatsApp(contact.whatsapp)} className="button button-outline">
                    <Icon name="message" />
                    {t.whatsapp[index]}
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
