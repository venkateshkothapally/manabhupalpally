import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { seedIfEmpty } from "@/lib/content";

export async function GET() {
  await seedIfEmpty();
  const pages = await db.legalPage.findMany({ orderBy: { order: "asc" } });
  return NextResponse.json({ legalPages: pages });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const page = await db.legalPage.create({
      data: {
        slug: body.slug || body.title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        title: body.title,
        content: body.content || "",
        icon: body.icon || "📄",
        visible: body.visible !== false,
        order: body.order ?? 0,
      },
    });
    return NextResponse.json({ page }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to create legal page" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
    const body = await request.json();
    const page = await db.legalPage.update({
      where: { id },
      data: {
        ...(body.slug !== undefined && { slug: body.slug }),
        ...(body.title !== undefined && { title: body.title }),
        ...(body.content !== undefined && { content: body.content }),
        ...(body.icon !== undefined && { icon: body.icon }),
        ...(body.visible !== undefined && { visible: body.visible }),
        ...(body.order !== undefined && { order: body.order }),
      },
    });
    return NextResponse.json({ page });
  } catch (error) {
    return NextResponse.json({ error: "Failed to update" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
    await db.legalPage.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}
