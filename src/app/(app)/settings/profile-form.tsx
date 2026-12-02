"use client";

import { useActionState, useState } from "react";
import { CircleCheck, LoaderCircle } from "lucide-react";
import { saveProfile, type ProfileState } from "@/app/actions";
import { TIMEZONES, validateProfile, type ProfileErrors, type ProfileInput } from "@/lib/profile";

const FIELD =
  "mt-1.5 h-10 w-full rounded-lg border bg-surface px-3 outline-none focus:border-brand focus-visible:outline-2 aria-[invalid=true]:border-bad";

export function ProfileForm({ initial }: { initial: ProfileInput }) {
  const [state, action, pending] = useActionState<ProfileState, FormData>(saveProfile, { status: "idle", errors: {} });
  const [values, setValues] = useState(initial);
  const [clientErrors, setClientErrors] = useState<ProfileErrors>({});
  const [touched, setTouched] = useState(false);

  // Server errors win until the user edits again.
  const errors = touched ? clientErrors : { ...clientErrors, ...state.errors };

  const set = (key: keyof ProfileInput) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const next = { ...values, [key]: e.target.value };
    setValues(next);
    setTouched(true);
    if (clientErrors[key]) setClientErrors(validateProfile({ ...next, name: next.name.trim(), email: next.email.trim() }));
  };

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    const found = validateProfile({ ...values, name: values.name.trim(), email: values.email.trim(), title: values.title.trim() });
    setClientErrors(found);
    setTouched(false);
    if (Object.keys(found).length > 0) {
      e.preventDefault();
      const first = Object.keys(found)[0];
      document.getElementById(`profile-${first}`)?.focus();
    }
  };

  const fieldProps = (key: keyof ProfileInput) => ({
    id: `profile-${key}`,
    name: key,
    value: values[key],
    onChange: set(key),
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `profile-${key}-error` : undefined,
    className: `${FIELD} ${errors[key] ? "border-bad" : "border-line-strong"}`,
  });

  const errorText = (key: keyof ProfileInput) =>
    errors[key] ? (
      <p id={`profile-${key}-error`} className="mt-1.5 text-[13px] text-bad">
        {errors[key]}
      </p>
    ) : null;

  return (
    <form action={action} onSubmit={onSubmit} noValidate className="grid gap-5 sm:grid-cols-2">
      <div>
        <label htmlFor="profile-name" className="font-medium">
          Full name
        </label>
        <input type="text" autoComplete="name" {...fieldProps("name")} />
        {errorText("name")}
      </div>
      <div>
        <label htmlFor="profile-email" className="font-medium">
          Work email
        </label>
        <input type="email" autoComplete="email" {...fieldProps("email")} />
        {errorText("email")}
      </div>
      <div>
        <label htmlFor="profile-title" className="font-medium">
          Job title <span className="font-normal text-ink-3">(optional)</span>
        </label>
        <input type="text" autoComplete="organization-title" {...fieldProps("title")} />
        {errorText("title")}
      </div>
      <div>
        <label htmlFor="profile-timezone" className="font-medium">
          Time zone
        </label>
        <select {...fieldProps("timezone")}>
          {TIMEZONES.map((tz) => (
            <option key={tz} value={tz}>
              {tz.replace("_", " ")}
            </option>
          ))}
        </select>
        {errorText("timezone")}
      </div>
      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand px-4 font-medium text-white transition-colors hover:bg-brand-hover active:translate-y-px disabled:opacity-70"
        >
          {pending && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
          {pending ? "Saving" : "Save profile"}
        </button>
        <p role="status" className="text-[13px]">
          {state.status === "saved" && !touched && !pending && (
            <span className="inline-flex items-center gap-1.5 text-good">
              <CircleCheck className="size-4" aria-hidden="true" />
              Profile saved
            </span>
          )}
        </p>
      </div>
    </form>
  );
}
