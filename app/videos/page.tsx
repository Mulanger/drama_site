import type { Metadata } from "next";
import { PageStub } from "@/components/page-stub";

export const metadata: Metadata = {
  title: "Videos",
};

export default function VideosPage() {
  return (
    <PageStub
      kicker="Videos"
      title="Saved from the VOD."
      description="Video pages are not built yet. Clips on this site are called videos."
    />
  );
}
