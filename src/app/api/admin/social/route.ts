import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { seedIfEmpty } from "@/lib/content";

export async function GET() {
  await seedIfEmpty();
  const links = await db.socialLink.findMany({ orderBy: { order: "asc" } });
  return NextResponse.json({ socialLinks: links });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const link = await db.socialLink.create({
      data: {
        platform: body.platform,
        label: body.label || body.platform,
        url: body.url || "#",
        icon: body.icon || "🔗",
        enabled: body.enabled !== false,
        order: body.order ?? 0,
      },
    });
    return NextResponse.json({ link }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to create social link" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
    const body = await request.json();
    const link = await db.socialLink.update({
      where: { id },
      data: {
        ...(body.platform !== undefined && { platform: body.platform }),
        ...(body.label !== undefined && { label: body.label }),
        ...(body.url !== undefined && { url: body.url }),
        ...(body.icon !== undefined && { icon: body.icon }),
        ...(body.enabled !== undefined && { enabled: body.enabled }),
        ...(body.order !== undefined && { order: body.order }),
      },
    });
    return NextResponse.json({ link });
  } catch (error) {
    return NextResponse.json({ error: "Failed to update" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
    await db.socialLink.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}
