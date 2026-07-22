import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET — list all subscribers (admin)
export async function GET() {
  const subscribers = await db.subscriber.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({ subscribers, count: subscribers.length });
}

// DELETE ?id=xxx — remove a subscriber
export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  await db.subscriber.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
