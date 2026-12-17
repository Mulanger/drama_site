import type { Metadata } from "next";
import { PageStub } from "@/components/page-stub";

export const metadata: Metadata = {
  title: "Drama hub",
};

export default function DramaHubPage() {
  return (
    <PageStub
      kicker="Drama hub"
      title="Drama hub"
      description="The story, timeline and videos are not on this page yet."
    />
  );
}
