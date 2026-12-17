import type { Metadata } from "next";
import { PageStub } from "@/components/page-stub";

export const metadata: Metadata = {
  title: "Following",
};

export default function FollowingPage() {
  return (
    <PageStub
      kicker="Following"
      title="Stories you follow."
      description="Following is not built yet. The mobile bar links here so the control has a destination."
    />
  );
}
