import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import {
  parseRevalidateBody,
  readProvidedSecret,
  secretsMatch,
} from "@/lib/revalidate/plan";

/**
 * Newsroom webhook. REVALIDATE_SECRET must match the bearer token or
 * the x-revalidate-secret header. Tags expire immediately so the next
 * read misses. updateTag is limited to Server Actions, so this route
 * uses revalidateTag with expire: 0.
 */
export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET?.trim() ?? "";
  if (!secret) {
    return NextResponse.json(
      { error: "Revalidation is not configured." },
      { status: 503 },
    );
  }

  const provided = readProvidedSecret(request);
  if (!provided || !secretsMatch(provided, secret)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const parsed = parseRevalidateBody(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  for (const tag of parsed.plan.tags) {
    revalidateTag(tag, { expire: 0 });
  }
  for (const path of parsed.plan.paths) {
    revalidatePath(path);
  }

  return NextResponse.json({
    revalidated: true,
    paths: parsed.plan.paths,
    tags: parsed.plan.tags,
  });
}
