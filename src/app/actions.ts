"use server";

import { redirect } from "next/navigation";
import { clearSession, requireSession, writeSession } from "@/lib/auth";
import { credentialsMatch, DEMO_ACCOUNT } from "@/lib/demo-account";
import { hasErrors, readProfile, validateProfile, type ProfileErrors, type ProfileInput } from "@/lib/profile";
import { newSessionPayload, safeNextPath } from "@/lib/session";

export interface LoginState {
  error?: string;
}

export async function login(_prev: LoginState, form: FormData): Promise<LoginState> {
  if (!credentialsMatch(form.get("email"), form.get("password"))) {
    return { error: "That email and password don't match the demo account. Use the credentials shown above." };
  }
  await writeSession(
    newSessionPayload({
      sub: "demo",
      name: DEMO_ACCOUNT.name,
      email: DEMO_ACCOUNT.email,
      title: DEMO_ACCOUNT.title,
      timezone: DEMO_ACCOUNT.timezone,
      plan: DEMO_ACCOUNT.plan,
    }),
  );
  redirect(safeNextPath(form.get("next")));
}

export async function logout(): Promise<void> {
  await clearSession();
  redirect("/login?signedOut=1");
}

export interface ProfileState {
  status: "idle" | "saved" | "invalid";
  errors: ProfileErrors;
  values?: ProfileInput;
}

export async function saveProfile(_prev: ProfileState, form: FormData): Promise<ProfileState> {
  const session = await requireSession();
  const values = readProfile(form);
  const errors = validateProfile(values);
  if (hasErrors(errors)) return { status: "invalid", errors, values };
  // Demo storage: the profile lives in the signed session cookie, nothing is written to disk.
  await writeSession({ ...session, ...values });
  return { status: "saved", errors: {}, values };
}
