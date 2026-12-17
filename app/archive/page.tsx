import type { Metadata } from "next";
import { PageStub } from "@/components/page-stub";

export const metadata: Metadata = {
  title: "Archive",
};

export default function ArchivePage() {
  return (
    <PageStub
      kicker="Archive"
      title="Closed stories stay up."
      description="The archive is not built yet. Hubs that go quiet stay readable once this page is filled in."
    />
  );
}
