import { cn } from "@/lib/utils";

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("text-ink", className)}>
      receipts
      <span className="text-signal">.</span>
    </span>
  );
}
