import type { Metadata } from "next";
import { PageStub } from "@/components/page-stub";

export const metadata: Metadata = {
  title: "Search",
};

export default function SearchPage() {
  return (
    <PageStub
      kicker="Search"
      title="Search the desk."
      description="Search is not built yet. This route is the shell the header opens."
    />
  );
}
