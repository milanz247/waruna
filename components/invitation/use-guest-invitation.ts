"use client";

import { useSyncExternalStore } from "react";
import { plainText, weddingPhase, type WeddingPhase } from "@/lib/invitation";
import { wedding } from "@/config/wedding";

function subscribeToUrl(callback: () => void) {
  window.addEventListener("popstate", callback);
  return () => window.removeEventListener("popstate", callback);
}

function subscribeToDate(callback: () => void) {
  const timer = window.setInterval(callback, 1000);
  document.addEventListener("visibilitychange", callback);
  return () => {
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", callback);
  };
}

const emptySearch = () => "";
const initialPhase = (): WeddingPhase => "before";

export function useGuestInvitation() {
  const search = useSyncExternalStore(subscribeToUrl, () => window.location.search, emptySearch);
  const phase = useSyncExternalStore(subscribeToDate, () => weddingPhase(Date.now()), initialPhase);
  const params = new URLSearchParams(search);
  const guest = plainText(params.get("guest"), 80);
  const prefill = wedding.invitation.prefillRsvp && params.get("prefill") !== "0";
  return { guest, rsvpName: prefill ? guest : "", phase };
}
