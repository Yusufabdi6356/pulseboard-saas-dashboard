import type { Metadata } from "next";
import { cookies } from "next/headers";
import { CardTitle, PageBand, PageBody, Panel } from "@/components/page-header";
import { requireSession } from "@/lib/auth";
import { THEME_COOKIE } from "@/lib/theme";
import { ProfileForm } from "./profile-form";
import { ThemeSwitch } from "./theme-switch";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const session = await requireSession();
  const theme = (await cookies()).get(THEME_COOKIE)?.value === "dark" ? "dark" : "light";
  return (
    <div>
      <PageBand title="Settings" description="Your profile and how Pulseboard looks for you." />
      <PageBody>
        <div className="max-w-3xl">
          <Panel className="p-[18px] sm:p-7">
            <CardTitle sub="Shown in the header and on digests you send to your team.">Profile</CardTitle>
            <div className="mt-5">
              <ProfileForm initial={{ name: session.name, email: session.email, title: session.title, timezone: session.timezone }} />
            </div>
          </Panel>
          <Panel className="mt-3 p-[18px] sm:p-7 md:mt-4">
            <div className="mb-4">
              <CardTitle>Appearance</CardTitle>
            </div>
            <ThemeSwitch initial={theme} />
          </Panel>
        </div>
      </PageBody>
    </div>
  );
}
