import type { Metadata } from "next";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-page-mobile py-10 md:px-page">
      <h1 className="text-section">Contact</h1>
      <p className="text-body text-copy">
        The test desk is not taking tips yet. This page is the destination for Send a tip and Share.
      </p>
    </div>
  );
}