"use client";

import { useState, type FormEvent } from "react";
import { approvedWishes } from "@/config/guestbook";
import type { Language } from "@/config/wedding";
import { copy } from "@/locales";
import { Icon, SectionHeading } from "@/components/ui/stationery";

export default function WeddingGuestbook({ language }: { language: Language }) {
  const t = copy[language].guestbook;
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const data = new FormData(event.currentTarget);
    setStatus("sending");
    try {
      const result = await fetch("/api/guestbook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...Object.fromEntries(data), language }),
      });
      setStatus(result.ok && (await result.json()).success ? "sent" : "error");
    } catch {
      setStatus("error");
    }
  }

  return (
    <section id="guestbook" className="section guestbook-section" data-reveal>
      <div className="page-width guestbook-inner">
        <SectionHeading title={t.title}><p>{t.intro}</p></SectionHeading>
        {approvedWishes.length > 0 && (
          <ul className="guestbook-wishes">
            {approvedWishes.map(({ id, name, wish }) => (
              <li key={id}>
                <blockquote dir="auto">{wish}</blockquote>
                <p><bdi>{name}</bdi></p>
              </li>
            ))}
          </ul>
        )}
        {status === "sent" ? (
          <p className="rsvp-success" role="status">{t.sent}</p>
        ) : (
          <form className="rsvp-form" onSubmit={submit} aria-describedby="guestbook-review">
            <div>
              <label htmlFor="wish-name">{t.name}</label>
              <input id="wish-name" name="name" autoComplete="name" required maxLength={80} pattern=".*\S.*" />
            </div>
            <div>
              <label htmlFor="wish-message">{t.wish}</label>
              <textarea id="wish-message" name="wish" rows={4} required maxLength={500} />
            </div>
            <div hidden>
              <label htmlFor="wish-website">Website</label>
              <input id="wish-website" name="website" tabIndex={-1} autoComplete="off" />
            </div>
            <p id="guestbook-review">{t.review}</p>
            {status === "error" && <p className="rsvp-error" role="alert">{t.error}</p>}
            <button className="button button-primary" disabled={status === "sending"} type="submit">
              <Icon name="message" />{status === "sending" ? t.sending : t.send}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
