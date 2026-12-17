import type { Metadata } from "next";
import { PageStub } from "@/components/page-stub";

export const metadata: Metadata = {
  title: "Account",
};

export default function AccountPage() {
  return (
    <PageStub
      kicker="Account"
      title="Your account."
      description="Account is not built yet. The mobile bar links here so the control has a destination."
    />
  );
}
