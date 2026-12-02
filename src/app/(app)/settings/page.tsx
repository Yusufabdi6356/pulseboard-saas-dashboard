import type { Metadata } from "next";
import { cookies } from "next/headers";
import { PageHeader, Panel } from "@/components/page-header";
import { requireSession } from "@/lib/auth";
import { THEME_COOKIE } from "@/lib/theme";
import { ProfileForm } from "./profile-form";
import { ThemeSwitch } from "./theme-switch";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const session = await requireSession();
  const theme = (await cookies()).get(THEME_COOKIE)?.value === "dark" ? "dark" : "light";
  return (
    <div className="max-w-3xl">
      <PageHeader title="Settings" description="Your profile and how Pulseboard looks for you." />
      <Panel className="p-5 sm:p-6">
        <h2 className="font-semibold">Profile</h2>
        <p className="mb-5 text-[13px] text-ink-3">Shown in the sidebar and on digests you send to your team.</p>
        <ProfileForm initial={{ name: session.name, email: session.email, title: session.title, timezone: session.timezone }} />
      </Panel>
      <Panel className="mt-6 p-5 sm:p-6">
        <h2 className="mb-4 font-semibold">Appearance</h2>
        <ThemeSwitch initial={theme} />
      </Panel>
    </div>
  );
}
