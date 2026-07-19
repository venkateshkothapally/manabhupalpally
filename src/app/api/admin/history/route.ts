import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/admin/history?sessionId=xxx — list history for a session
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const sessionId = searchParams.get("sessionId") || "default";
  const limit = parseInt(searchParams.get("limit") || "50", 10);
  const history = await db.history.findMany({
    where: { sessionId },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
  return NextResponse.json({ history });
}

// POST — record a history entry
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const sessionId = body.sessionId || "default";
    // Don't record duplicates within 10 seconds
    const recent = await db.history.findFirst({
      where: { sessionId, title: body.title, url: body.url, createdAt: { gt: new Date(Date.now() - 10000) } },
    });
    if (recent) return NextResponse.json({ history: recent, duplicate: true });
    const entry = await db.history.create({
      data: {
        sessionId,
        type: body.type || "page",
        itemId: body.itemId || null,
        title: body.title,
        url: body.url,
        pageSlug: body.pageSlug || null,
      },
    });
    return NextResponse.json({ history: entry }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to record history" }, { status: 500 });
  }
}

// DELETE ?sessionId=xxx — clear all history for a session
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get("sessionId") || "default";
    await db.history.deleteMany({ where: { sessionId } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Failed to clear history" }, { status: 500 });
  }
}
