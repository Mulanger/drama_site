"use client";

import { usePathname } from "next/navigation";
import { MobileNav } from "@/components/mobile-nav";

export function MobileNavClient() {
  return <MobileNav pathname={usePathname()} />;
}
