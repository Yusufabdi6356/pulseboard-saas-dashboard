/**
 * The one demo login. These credentials are printed on the login page on
 * purpose; they unlock fictional data only.
 */
export const DEMO_ACCOUNT = {
  email: "demo@pulseboard.example",
  password: "pulse-demo-2026",
  name: "Robin Achterberg",
  title: "Head of Finance, Fernway",
  timezone: "Europe/Amsterdam",
  plan: "solo" as const,
};

export function credentialsMatch(email: unknown, password: unknown): boolean {
  return (
    typeof email === "string" &&
    typeof password === "string" &&
    email.trim().toLowerCase() === DEMO_ACCOUNT.email &&
    password === DEMO_ACCOUNT.password
  );
}

/** Fernway is the fictional subscription business the dashboard reports on. */
export const BUSINESS = {
  name: "Fernway",
  description: "online booking software for clinics, studios and salons",
};
