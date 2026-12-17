import type { Metadata } from "next";
import { PageStub } from "@/components/page-stub";

export const metadata: Metadata = {
  title: "Latest",
};

export default function HomePage() {
  return (
    <PageStub
      kicker="Latest"
      title="Streamer drama, on the record."
      description="Quotes are checked against the source video before they run. Drama hubs, timelines and videos are not on this page yet."
    />
  );
}
