import { NextResponse } from "next/server";
import { db } from "@/lib/db";

// POST /api/admin/seed — force a re-seed (wipes and re-imports original data)
export async function POST() {
  try {
    await db.card.deleteMany();
    await db.category.deleteMany();
    await db.page.deleteMany();
    // Re-run seed by importing the function (circular-safe via dynamic import)
    const { seedIfEmpty } = await import("@/lib/content");
    await seedIfEmpty();
    return NextResponse.json({ success: true, message: "Database re-seeded from original data" });
  } catch (error) {
    console.error("Seed error:", error);
    return NextResponse.json({ error: "Seed failed" }, { status: 500 });
  }
}
