"use client";

import { useActionState } from "react";
import { Lock } from "lucide-react";
import { loginOrganizerAction, type LoginState } from "@/app/invite-guest/actions";
import { Flourish, Monogram } from "@/components/ui/stationery";
import { wedding } from "@/config/wedding";

const initialState: LoginState = {};

export default function OrganizerLoginForm() {
  const [state, action, pending] = useActionState(loginOrganizerAction, initialState);

  return (
    <main className="invite-generator-page">
      <div className="opening-border" aria-hidden="true" />
      <section className="invite-generator-card" aria-labelledby="organizer-login-heading">
        <div className="invite-generator-header">
          <div className="invite-monogram-badge">
            <Monogram />
          </div>
          <Flourish />
          <p className="eyebrow">{wedding.couple.names}</p>
          <h1 id="organizer-login-heading">Invite a Guest</h1>
          <p className="invite-subtitle">Enter the organizer password to generate personalized wedding invitations.</p>
        </div>

        <form action={action} className="rsvp-form invite-form">
          <div>
            <label htmlFor="organizer-password">Organizer Password</label>
            <input
              id="organizer-password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="Enter organizer password"
            />
          </div>

          {state.error && (
            <p role="alert" className="rsvp-error">
              {state.error}
            </p>
          )}

          <button type="submit" disabled={pending} className="button button-primary rsvp-submit">
            <Lock aria-hidden="true" />
            {pending ? "Verifying..." : "Unlock Generator"}
          </button>
        </form>
      </section>
    </main>
  );
}
