import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import { Suspense } from "react";
import { MobileNav } from "@/components/mobile-nav";
import { MobileNavClient } from "@/components/mobile-nav-client";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SiteHeaderClient } from "@/components/site-header-client";
import { UtilityBar } from "@/components/utility-bar";
import { cacheTags } from "@/lib/data/cache-policy";
import { getDeskChrome } from "@/lib/view/desk";
import { cacheLife, cacheTag } from "next/cache";
import "./globals.css";

async function loadChrome() {
  "use cache";
  cacheLife("minutes");
  cacheTag(cacheTags.pills);
  return getDeskChrome();
}

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "receipts.",
    template: "%s · receipts.",
  },
  description:
    "Streamer drama, on the record. Every quote is checked against the source VOD before it runs.",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const chrome = await loadChrome();
  return (
    <html lang="en" className={`${poppins.variable} h-full`}>
      <body className="flex min-h-full flex-col bg-paper font-sans text-ink antialiased">
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:bg-surface focus:px-4 focus:py-2 focus:text-nav"
        >
          Skip to content
        </a>
        <UtilityBar chrome={chrome} />
        <Suspense fallback={<SiteHeader pathname="/" />}>
          <SiteHeaderClient />
        </Suspense>
        <main id="content" className="flex-1">
          {children}
        </main>
        <SiteFooter />
        <Suspense fallback={<MobileNav pathname="/" />}>
          <MobileNavClient />
        </Suspense>
      </body>
    </html>
  );
}
