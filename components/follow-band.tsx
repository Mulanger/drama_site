"use client";

import { useState } from "react";

export function FollowBand() {
  const [note, setNote] = useState("");

  return (
    <section id="alerts" className="mx-auto w-full max-w-page px-page-mobile pt-16 md:px-page">
      <div className="flex flex-wrap items-center justify-between gap-x-12 gap-y-6 rounded-hero bg-ink px-11 py-11 text-surface">
        <div className="flex max-w-md flex-1 flex-col gap-2.5">
          <h2 className="text-promo">Get the next response before the video spreads.</h2>
          <p className="text-subhead text-inverse">
            Follow a test feud and the desk will send one note when the other side answers. No digest.
          </p>
        </div>
        <form
          className="flex min-w-0 flex-1 basis-96 flex-wrap gap-2.5"
          onSubmit={(event) => {
            event.preventDefault();
            setNote("Alerts are not connected. This form only confirms the test shell.");
          }}
        >
          <label htmlFor="alert-email" className="sr-only">
            Email address
          </label>
          <input
            id="alert-email"
            type="email"
            required
            placeholder="you@example.com"
            className="h-13 min-w-0 flex-1 rounded-pill bg-surface px-5 text-subhead text-ink"
          />
          <button type="submit" className="h-13 rounded-pill bg-signal px-6 text-subhead font-semibold text-surface">
            Follow feuds
          </button>
          <p role="status" className="basis-full text-meta-sm text-inverse">
            {note}
          </p>
        </form>
      </div>
    </section>
  );
}
