import type { Metadata } from "next";
import { PageStub } from "@/components/page-stub";

export const metadata: Metadata = {
  title: "Video",
};

export default function VideoPage() {
  return (
    <PageStub
      kicker="Video"
      title="Video"
      description="Playback is not on this page yet. Clips on this site are called videos."
    />
  );
}
