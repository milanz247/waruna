"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  ORGANIZER_COOKIE_NAME,
  ORGANIZER_SESSION_MAX_AGE_SECONDS,
  createOrganizerSessionToken,
  isOrganizerAuthEnabled,
  verifyOrganizerPassword,
} from "@/lib/organizer-auth";

export type LoginState = {
  error?: string;
};

export async function loginOrganizerAction(_prevState: LoginState, formData: FormData): Promise<LoginState> {
  if (!isOrganizerAuthEnabled()) {
    redirect("/invite-guest");
  }

  const candidate = String(formData.get("password") ?? "").trim();
  if (!verifyOrganizerPassword(candidate)) {
    return { error: "Incorrect organizer password. Please try again." };
  }

  const cookieStore = await cookies();
  cookieStore.set(ORGANIZER_COOKIE_NAME, createOrganizerSessionToken(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/invite-guest",
    maxAge: ORGANIZER_SESSION_MAX_AGE_SECONDS,
  });

  redirect("/invite-guest");
}

export async function logoutOrganizerAction() {
  const cookieStore = await cookies();
  cookieStore.delete({
    name: ORGANIZER_COOKIE_NAME,
    path: "/invite-guest",
  });
  redirect("/invite-guest");
}
