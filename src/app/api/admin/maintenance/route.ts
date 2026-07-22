import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { seedIfEmpty } from "@/lib/content";

// GET — check maintenance status (public)
// PUT — toggle maintenance mode (admin only, protected by middleware)
export async function GET() {
  await seedIfEmpty();
  const setting = await db.setting.findUnique({ where: { key: "maintenanceMode" } });
  return NextResponse.json({ enabled: setting?.value === "true" });
}

export async function PUT(request: NextRequest) {
  const { enabled } = await request.json();
  await db.setting.upsert({ where: { key: "maintenanceMode" }, create: { key: "maintenanceMode", value: String(enabled) }, update: { value: String(enabled) } });
  return NextResponse.json({ success: true, enabled });
}
