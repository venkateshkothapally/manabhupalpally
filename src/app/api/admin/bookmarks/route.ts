import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/admin/bookmarks?sessionId=xxx — list bookmarks for a session
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const sessionId = searchParams.get("sessionId") || "default";
  const bookmarks = await db.bookmark.findMany({
    where: { sessionId },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ bookmarks });
}

// POST — create a bookmark
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const sessionId = body.sessionId || "default";
    // Prevent duplicates
    const existing = await db.bookmark.findFirst({
      where: { sessionId, title: body.title, url: body.url },
    });
    if (existing) return NextResponse.json({ bookmark: existing, duplicate: true });
    const bookmark = await db.bookmark.create({
      data: {
        sessionId,
        cardId: body.cardId || null,
        articleId: body.articleId || null,
        title: body.title,
        url: body.url,
        category: body.category || null,
        note: body.note || null,
      },
    });
    return NextResponse.json({ bookmark }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to create bookmark" }, { status: 500 });
  }
}

// DELETE ?id=xxx — delete a bookmark
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
    await db.bookmark.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}
