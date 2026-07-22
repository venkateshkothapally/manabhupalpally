import { NextResponse } from "next/server";
import { getContent } from "@/lib/content";
import { buildStaticContent } from "@/lib/static-content";

// GET /api/content — returns the full content tree (single source of truth)
// Falls back to static data when the database (SQLite) is unavailable,
// which is the case on Vercel's serverless/edge runtime.
export async function GET() {
  // Try the database first (local development with SQLite)
  try {
    const content = await getContent();
    return NextResponse.json(content);
  } catch (dbError) {
    console.warn("Database unavailable, falling back to static content:", dbError);
  }

  // Fallback: build content from static data files
  // This ensures the site works on Vercel where SQLite filesystem writes are not allowed
  try {
    const staticContent = buildStaticContent();
    return NextResponse.json(staticContent);
  } catch (staticError) {
    console.error("Static content fallback also failed:", staticError);
    return NextResponse.json(
      { error: "Failed to load content from both database and static data" },
      { status: 500 }
    );
  }
}
