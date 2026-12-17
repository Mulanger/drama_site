import type { Metadata } from "next";

export const metadata: Metadata = { title: "How heat works" };

export default function HowHeatWorksPage() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-page-mobile py-10 md:px-page">
      <h1 className="text-section">How heat works</h1>
      <p className="text-body text-copy">
        Heat is a test score from 0 to 100. At 75 the bar turns signal red and the desk picks the story up. Below 75 the bar stays ink. Cooling stories use the muted bar. These numbers come from the fixture file, not a live room.
      </p>
    </div>
  );
}
