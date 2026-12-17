import Link from "next/link";
import { Wordmark } from "@/components/wordmark";

const coverage = [
  { href: "/videos", label: "Videos" },
  { href: "/archive", label: "Archive" },
] as const;

const platforms = ["Twitch", "Kick", "YouTube"] as const;

const about = [
  { href: "/corrections", label: "Corrections" },
  { href: "/how-heat-works", label: "How heat works" },
  { href: "/contact", label: "Contact" },
] as const;

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-rule bg-surface pb-mobile-nav md:pb-0">
      <div className="mx-auto flex max-w-page flex-wrap justify-between gap-x-16 gap-y-8 px-page-mobile py-11 md:px-page">
        <div className="flex max-w-sm flex-1 flex-col gap-3">
          <span className="text-wordmark-footer">
            <Wordmark />
          </span>
          <p className="text-ui text-muted">
            Streamer drama, on the record. Every quote is checked against the
            source VOD before it runs.
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-16 gap-y-6">
          <div className="flex flex-col gap-2.5">
            <span className="text-label text-quiet">Coverage</span>
            {coverage.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-nav text-ink hover:text-signal"
              >
                {item.label}
              </Link>
            ))}
          </div>
          <div className="flex flex-col gap-2.5">
            <span className="text-label text-quiet">Platforms</span>
            {platforms.map((name) => (
              <span key={name} className="text-nav text-ink">
                {name}
              </span>
            ))}
          </div>
          <div className="flex flex-col gap-2.5">
            <span className="text-label text-quiet">About</span>
            {about.map((item) => (
              <Link key={item.href} href={item.href} className="text-nav text-ink hover:text-signal">
                {item.label}
              </Link>
            ))}
          </div>
        </nav>
      </div>
    </footer>
  );
}
