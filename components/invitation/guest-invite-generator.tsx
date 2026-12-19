"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { Check, Copy, ExternalLink, LogOut, MessageCircle, RotateCcw, Share2, Sparkles } from "lucide-react";
import { logoutOrganizerAction } from "@/app/invite-guest/actions";
import { Flourish, Monogram } from "@/components/ui/stationery";
import { wedding } from "@/config/wedding";
import {
  MAX_GUEST_NAME_LENGTH,
  buildInvitationShareMessage,
  buildPersonalizedInvitationUrl,
  buildWhatsAppShareUrl,
  encodeGuestSlug,
  validateGuestNameInput,
} from "@/lib/invitation";

type GeneratorProps = {
  productionUrl: string;
  authEnabled: boolean;
};

const subscribeNoop = () => () => {};
const getCanNativeShare = () => typeof navigator !== "undefined" && typeof navigator.share === "function";
const getServerCanNativeShare = () => false;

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

export default function GuestInviteGenerator({ productionUrl, authEnabled }: GeneratorProps) {
  const [guestInput, setGuestInput] = useState("");
  const [generatedGuest, setGeneratedGuest] = useState("");
  const [generatedUrl, setGeneratedUrl] = useState("");
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [copiedTarget, setCopiedTarget] = useState<"link" | "message" | null>(null);
  const canNativeShare = useSyncExternalStore(subscribeNoop, getCanNativeShare, getServerCanNativeShare);
  const inputRef = useRef<HTMLInputElement>(null);
  const feedbackTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (feedbackTimer.current !== null) {
        window.clearTimeout(feedbackTimer.current);
      }
    };
  }, []);

  const shareMessage = generatedGuest && generatedUrl
    ? buildInvitationShareMessage(generatedGuest, generatedUrl)
    : "";
  const whatsappUrl = shareMessage ? buildWhatsAppShareUrl(shareMessage) : "";
  const previewSlug = generatedGuest ? encodeGuestSlug(generatedGuest) : "";
  const previewPath = previewSlug ? `/guest/${previewSlug}` : "";

  function showFeedback(message: string, target: "link" | "message" | null = null) {
    setFeedback(message);
    setCopiedTarget(target);
    if (feedbackTimer.current !== null) {
      window.clearTimeout(feedbackTimer.current);
    }
    feedbackTimer.current = window.setTimeout(() => {
      setCopiedTarget(null);
    }, 3200);
  }

  function handleGenerate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback("");
    setCopiedTarget(null);

    const validation = validateGuestNameInput(guestInput);
    if (!validation.ok) {
      if (validation.error === "empty") {
        setError("Please enter a guest or family name.");
      } else if (validation.error === "too_long") {
        setError(`Guest name must be ${MAX_GUEST_NAME_LENGTH} characters or fewer.`);
      } else {
        setError("Please enter a valid guest name using letters or numbers.");
      }
      inputRef.current?.focus();
      return;
    }

    const url = buildPersonalizedInvitationUrl(productionUrl, validation.name);
    if (!url) {
      setError("Could not build a valid invitation link for that name.");
      return;
    }

    setError("");
    setGuestInput(validation.name);
    setGeneratedGuest(validation.name);
    setGeneratedUrl(url);
    showFeedback(`Personalized invitation link ready for ${validation.name}.`);
  }

  async function handleCopy(text: string, target: "link" | "message") {
    const ok = await copyTextToClipboard(text);
    if (ok) {
      showFeedback(
        target === "link" ? "Invitation link copied to clipboard." : "Invitation message copied to clipboard.",
        target,
      );
    } else {
      showFeedback("Could not copy automatically. Please copy the text manually.");
    }
  }

  async function handleNativeShare() {
    if (!canNativeShare || !generatedUrl || !shareMessage) return;
    try {
      await navigator.share({
        title: `${wedding.couple.names} · Wedding Invitation`,
        text: shareMessage,
        url: generatedUrl,
      });
      showFeedback("Invitation shared.");
    } catch (shareError) {
      if (shareError instanceof Error && shareError.name === "AbortError") return;
      showFeedback("Sharing could not be completed on this device.");
    }
  }

  function handleClear() {
    setGuestInput("");
    setGeneratedGuest("");
    setGeneratedUrl("");
    setError("");
    setFeedback("");
    setCopiedTarget(null);
    inputRef.current?.focus();
  }

  return (
    <main className="invite-generator-page">
      <div className="opening-border" aria-hidden="true" />
      <section className="invite-generator-card" aria-labelledby="invite-guest-heading">
        {authEnabled && (
          <div className="organizer-topbar">
            <form action={logoutOrganizerAction}>
              <button type="submit" className="text-link organizer-logout">
                <LogOut aria-hidden="true" />
                Sign out
              </button>
            </form>
          </div>
        )}

        <div className="invite-generator-header">
          <div className="invite-monogram-badge">
            <Monogram />
          </div>
          <Flourish />
          <p className="eyebrow">{wedding.couple.names}</p>
          <h1 id="invite-guest-heading">Invite a Guest</h1>
          <p className="invite-subtitle">
            Create a personalized wedding invitation link to share directly via WhatsApp.
          </p>
        </div>

        <form onSubmit={handleGenerate} noValidate className="rsvp-form invite-form">
          <div>
            <label htmlFor="guest-name-input">Guest Name</label>
            <input
              ref={inputRef}
              id="guest-name-input"
              name="guestName"
              type="text"
              value={guestInput}
              onChange={(event) => {
                setGuestInput(event.currentTarget.value);
                setGeneratedGuest("");
                setGeneratedUrl("");
                setFeedback("");
                setCopiedTarget(null);
                if (error) setError("");
              }}
              maxLength={MAX_GUEST_NAME_LENGTH + 10}
              placeholder="e.g. Perera Family or උපේක්ෂා පවුල"
              autoComplete="off"
              aria-describedby="guest-name-hint"
              aria-invalid={Boolean(error)}
            />
            <p id="guest-name-hint" className="invite-field-hint">
              Supports English and Sinhala names, spaces, family titles, and up to {MAX_GUEST_NAME_LENGTH} characters.
            </p>
          </div>

          {error && (
            <p role="alert" className="rsvp-error">
              {error}
            </p>
          )}

          <div className="invite-primary-actions">
            <button type="submit" className="button button-primary">
              <Sparkles aria-hidden="true" />
              Generate Invitation
            </button>
            <button type="button" onClick={handleClear} className="button button-outline">
              <RotateCcw aria-hidden="true" />
              Clear
            </button>
          </div>
        </form>

        {feedback && (
          <p role="status" aria-live="polite" className="invite-status">
            {feedback}
          </p>
        )}

        {generatedUrl && (
          <div className="invite-result" aria-live="polite">
            <div className="invite-result-header">
              <p className="eyebrow">Personalized For</p>
              <p className="invite-guest-preview">
                Dear <bdi>{generatedGuest}</bdi>,
              </p>
            </div>

            <div className="invite-url-group">
              <div className="invite-url-label-row">
                <span className="invite-label">Generated Invitation URL</span>
                {previewPath && (
                  <a href={previewPath} target="_blank" rel="noopener noreferrer" className="text-link invite-preview-link">
                    Preview
                    <ExternalLink aria-hidden="true" />
                  </a>
                )}
              </div>
              <div className="invite-url-box">
                <code className="invite-url-text">{generatedUrl}</code>
              </div>
            </div>

            <div className="invite-actions">
              <button
                type="button"
                onClick={() => handleCopy(generatedUrl, "link")}
                className="button button-outline"
              >
                {copiedTarget === "link" ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
                {copiedTarget === "link" ? "Link Copied" : "Copy Link"}
              </button>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="button button-primary"
              >
                <MessageCircle aria-hidden="true" />
                Share via WhatsApp
              </a>

              <button
                type="button"
                onClick={() => handleCopy(shareMessage, "message")}
                className="button button-outline"
              >
                {copiedTarget === "message" ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
                {copiedTarget === "message" ? "Message Copied" : "Copy Invitation Message"}
              </button>

              {canNativeShare && (
                <button
                  type="button"
                  onClick={handleNativeShare}
                  className="button button-outline"
                >
                  <Share2 aria-hidden="true" />
                  Share
                </button>
              )}
            </div>

            <details className="invite-message-preview">
              <summary>Preview invitation message</summary>
              <pre>{shareMessage}</pre>
            </details>
          </div>
        )}

        <div className="invite-privacy-note">
          <p>
            Privacy note: Guest names are encoded directly into the link and are not stored on the server.
            Names in shared URLs may be visible to recipients, browser history, and link-preview services.
          </p>
          {!authEnabled && (
            <p className="invite-auth-tip">
              Organizer lock is off. Set <code>INVITE_GUEST_PASSWORD</code> in your environment variables to require a password.
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
