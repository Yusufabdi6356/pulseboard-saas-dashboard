/** Shared by the settings form (instant feedback) and the server action (the real check). */

export interface ProfileInput {
  name: string;
  email: string;
  title: string;
  timezone: string;
}

export type ProfileErrors = Partial<Record<keyof ProfileInput, string>>;

export const TIMEZONES = [
  "America/Los_Angeles",
  "America/New_York",
  "America/Toronto",
  "Europe/London",
  "Europe/Amsterdam",
  "Europe/Berlin",
  "Europe/Stockholm",
  "Africa/Johannesburg",
  "Australia/Sydney",
  "Pacific/Auckland",
] as const;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function readProfile(form: FormData): ProfileInput {
  const text = (key: string) => {
    const value = form.get(key);
    return typeof value === "string" ? value.trim() : "";
  };
  return { name: text("name"), email: text("email"), title: text("title"), timezone: text("timezone") };
}

export function validateProfile(input: ProfileInput): ProfileErrors {
  const errors: ProfileErrors = {};
  if (input.name.length === 0) errors.name = "Enter your name.";
  else if (input.name.length < 2) errors.name = "Name must be at least 2 characters.";
  else if (input.name.length > 60) errors.name = "Name must be 60 characters or fewer.";

  if (input.email.length === 0) errors.email = "Enter your work email.";
  else if (!EMAIL_PATTERN.test(input.email)) errors.email = "Enter an email like name@company.com.";
  else if (input.email.length > 120) errors.email = "Email must be 120 characters or fewer.";

  if (input.title.length > 80) errors.title = "Job title must be 80 characters or fewer.";

  if (!(TIMEZONES as readonly string[]).includes(input.timezone)) errors.timezone = "Choose a time zone from the list.";
  return errors;
}

export function hasErrors(errors: ProfileErrors): boolean {
  return Object.keys(errors).length > 0;
}
