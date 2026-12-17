import Link from "next/link";
import type { DeskChrome } from "@/lib/view/desk";

export function UtilityBar({ chrome }: { chrome: DeskChrome }) {
  return (
    <div className="hidden border-b border-rule bg-surface md:block">
      <div className="mx-auto flex max-w-page flex-wrap items-center justify-between gap-x-6 gap-y-1.5 px-page py-2 text-meta-sm text-muted">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
          <span>{chrome.dateLabel}</span>
          <span className="inline-flex items-center gap-2 font-medium text-ink">
            <span aria-hidden className="size-1.5 rounded-full bg-signal" />
            {chrome.line}
          </span>
        </div>
        <div className="flex gap-5">
          <Link href="/#alerts" className="hover:text-signal">
            Newsletter
          </Link>
          <Link href="/contact" className="hover:text-signal">
            Send a tip
          </Link>
          <Link href="/account" className="hover:text-signal">
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}