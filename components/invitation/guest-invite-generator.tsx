"use client";

import { useRef, useState, useTransition, type FormEvent } from "react";
import { generateInvitationAction, type InvitationLinkState } from "@/app/invite-guest/actions";
import { wedding } from "@/config/wedding";
import { MAX_GUEST_NAME_LENGTH } from "@/lib/invitation";

async function copyTextToClipboard(value: string) {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch {
      // Fall through to legacy selection copy for restricted webviews.
    }
  }

  if (typeof document === "undefined") return false;
  const textarea = document.createElement("textarea");
  textarea.value = value;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  let copied = false;
  try {
    copied = document.execCommand("copy");
  } catch {
    copied = false;
  } finally {
    document.body.removeChild(textarea);
  }
  return copied;
}

export default function GuestInviteGenerator() {
  const [result, setResult] = useState<InvitationLinkState>({});
  const [feedback, setFeedback] = useState("");
  const [pending, startTransition] = useTransition();
  const urlField = useRef<HTMLInputElement>(null);

  function generateLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback("");
    const data = new FormData(event.currentTarget);
    startTransition(async () => {
      try {
        setResult(await generateInvitationAction(data));
      } catch {
        setResult({ error: "Could not generate the invitation link. Please try again." });
      }
    });
  }

  async function copyLink() {
    if (!result.url) return;
    if (await copyTextToClipboard(result.url)) {
      setFeedback("Link copied.");
    } else {
      urlField.current?.select();
      setFeedback("Copy the selected link manually.");
    }
  }

  return (
    <main className="invite-generator-page">
      <section className="invite-generator-card" aria-label="Generate a guest invitation">
        <form onSubmit={generateLink} className="rsvp-form invite-form">
          <div>
            <label htmlFor="invite-guest-name">Guest or Family Name</label>
            <input id="invite-guest-name" name="guestName" required maxLength={MAX_GUEST_NAME_LENGTH} />
          </div>
          <div>
            <label htmlFor="invite-max-guests">Number of Guests</label>
            <select id="invite-max-guests" name="maxGuests" defaultValue="1">
              {Array.from({ length: wedding.rsvp.maxGuestCount }, (_, index) => (
                <option key={index + 1} value={index + 1}>{index + 1}</option>
              ))}
            </select>
          </div>
          {result.error && <p className="rsvp-error" role="alert">{result.error}</p>}
          <button className="button button-primary" disabled={pending} type="submit">
            {pending ? "Generating…" : "Generate Invitation Link"}
          </button>
        </form>
        {result.url && !pending && (
          <div className="rsvp-form invite-result">
            <div>
              <label htmlFor="invite-url">Generated URL</label>
              <input id="invite-url" ref={urlField} type="url" value={result.url} readOnly />
            </div>
            <button className="button button-outline" type="button" onClick={copyLink}>Copy Link</button>
            <p className="invite-status" role="status">{feedback}</p>
          </div>
        )}
      </section>
    </main>
  );
}
