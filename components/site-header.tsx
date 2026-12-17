import Link from "next/link";
import { BellIcon, SearchIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Wordmark } from "@/components/wordmark";
import { cn } from "@/lib/utils";

const sections = [
  { href: "/", label: "Latest" },
  { href: "/videos", label: "Videos" },
  { href: "/archive", label: "Archive" },
] as const;

function isCurrent(pathname: string, href: string): boolean {
  if (href === "/") {
    return pathname === "/";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader({ pathname }: { pathname: string }) {
  return (
    <header className="border-b border-rule bg-surface">
      <div className="mx-auto flex h-header items-center justify-between ps-header-start pe-header-end md:hidden">
        <Link href="/" className="text-wordmark-mobile hover:text-signal">
          <Wordmark />
        </Link>
        <div className="flex items-center">
          <Link
            href="/search"
            aria-label="Search"
            className="inline-flex size-touch items-center justify-center text-ink hover:text-signal"
          >
            <SearchIcon className="size-5" />
          </Link>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Alerts"
            className="text-ink"
          >
            <BellIcon className="size-5" />
          </Button>
        </div>
      </div>

      <div className="mx-auto hidden max-w-page flex-wrap items-center gap-x-11 gap-y-3.5 px-page py-4 md:flex">
        <Link href="/" className="text-wordmark hover:text-signal">
          <Wordmark />
        </Link>
        <nav
          aria-label="Sections"
          className="flex min-h-touch flex-1 flex-wrap items-center gap-x-7 gap-y-1"
        >
          {sections.map((section) => {
            const current = isCurrent(pathname, section.href);
            return (
              <Link
                key={section.href}
                href={section.href}
                aria-current={current ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-touch items-center border-b-2 text-nav",
                  current
                    ? "border-ink text-ink"
                    : "border-transparent text-muted hover:text-signal",
                )}
              >
                {section.label}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-2.5">
          <Button variant="outline" size="icon" asChild>
            <Link href="/search" aria-label="Search">
              <SearchIcon />
            </Link>
          </Button>
          <Button type="button" data-alerts>
            <BellIcon />
            Get alerts
          </Button>
        </div>
      </div>
    </header>
  );
}
