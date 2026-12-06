import type { Metadata } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { cookies } from "next/headers";
import { THEME_COOKIE } from "@/lib/theme";
import "./globals.css";

const body = Plus_Jakarta_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const mono = JetBrains_Mono({
  variable: "--font-mono-face",
  subsets: ["latin"],
  weight: ["500", "600"],
});

const SITE_URL = "https://saas-dashboard-three-coral.vercel.app";
const DESCRIPTION = "Pulseboard: subscription revenue analytics (MRR, churn, customers, billing) for Fernway, a fictional booking-software company.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Pulseboard", template: "%s · Pulseboard" },
  description: DESCRIPTION,
  robots: { index: true, follow: true },
  openGraph: { type: "website", siteName: "Pulseboard", title: "Pulseboard: SaaS revenue analytics", description: DESCRIPTION },
  twitter: { card: "summary_large_image", title: "Pulseboard: SaaS revenue analytics", description: DESCRIPTION },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Pulseboard",
  url: SITE_URL,
  description: DESCRIPTION,
  applicationCategory: "BusinessApplication",
  operatingSystem: "Any",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const theme = (await cookies()).get(THEME_COOKIE)?.value === "dark" ? "dark" : "light";
  return (
    <html lang="en" className={`${body.variable} ${mono.variable} ${theme === "dark" ? "dark" : ""} antialiased`}>
      <body className="min-h-dvh">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:font-bold focus:text-[#2a1f7a]"
        >
          Skip to content
        </a>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </body>
    </html>
  );
}
