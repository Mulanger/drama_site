import type { Metadata } from "next";

export const metadata: Metadata = { title: "Corrections" };

export default function CorrectionsPage() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-page-mobile py-10 md:px-page">
      <h1 className="text-section">Corrections</h1>
      <p className="text-body text-copy">
        Test articles link here. A correction is posted on the story when a checked quote was wrong. Nothing on this desk is a real story, so there are no corrections yet.
      </p>
    </div>
  );
}
