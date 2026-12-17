import { NextResponse } from "next/server";

/**
 * On-demand revalidation lands with the Supabase source.
 * This stub refuses every call and does not read a secret or touch the cache.
 */
export function POST() {
  return NextResponse.json(
    { error: "On-demand revalidation is not implemented yet." },
    { status: 501 },
  );
}
