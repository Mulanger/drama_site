"use client";

import { usePathname } from "next/navigation";
import { SiteHeader } from "@/components/site-header";

export function SiteHeaderClient() {
  return <SiteHeader pathname={usePathname()} />;
}
