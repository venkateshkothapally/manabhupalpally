import { NextResponse } from "next/server";
import { getContent } from "@/lib/content";

// GET /api/content — returns the full content tree (single source of truth)
export async function GET() {
  try {
    const content = await getContent();
    return NextResponse.json(content);
  } catch (error) {
    console.error("Content fetch error:", error);
    return NextResponse.json(
      { error: "Failed to load content" },
      { status: 500 }
    );
  }
}
