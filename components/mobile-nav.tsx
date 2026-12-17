import Link from "next/link";
import {
  AccountIcon,
  BookmarkIcon,
  HomeIcon,
  VideoIcon,
} from "@/components/icons";
import { cn } from "@/lib/utils";

const items = [
  { href: "/", label: "Home", icon: HomeIcon },
  { href: "/videos", label: "Videos", icon: VideoIcon },
  { href: "/following", label: "Following", icon: BookmarkIcon },
  { href: "/account", label: "Account", icon: AccountIcon },
] as const;

function isCurrent(pathname: string, href: string): boolean {
  if (href === "/") {
    return pathname === "/";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function MobileNav({
  pathname,
  contained = false,
}: {
  pathname: string;
  contained?: boolean;
}) {
  return (
    <nav
      aria-label="Main"
      className={`${contained ? "absolute inset-x-0 bottom-0" : "fixed inset-x-0 bottom-0 z-20 md:hidden"} flex h-mobile-nav items-center justify-around border-t border-rule bg-surface px-2 pb-5`}
    >
      {items.map((item) => {
        const current = isCurrent(pathname, item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={current ? "page" : undefined}
            className={cn(
              "inline-flex h-14 w-16 flex-col items-center justify-center gap-1",
              current
                ? "text-micro-nav-current text-ink"
                : "text-micro-nav text-quiet",
            )}
          >
            <Icon />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
