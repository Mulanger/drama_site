import type { Metadata } from "next";
import { PageStub } from "@/components/page-stub";

export const metadata: Metadata = {
  title: "News",
};

export default function NewsPage() {
  return (
    <PageStub
      kicker="News"
      title="News"
      description="The article is not on this page yet."
    />
  );
}