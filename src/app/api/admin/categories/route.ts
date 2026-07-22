import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { seedIfEmpty } from "@/lib/content";

// GET /api/admin/categories?pageId=xxx — list categories (optionally filtered)
export async function GET(request: NextRequest) {
  await seedIfEmpty();
  const { searchParams } = new URL(request.url);
  const pageId = searchParams.get("pageId");
  const categories = await db.category.findMany({
    where: pageId ? { pageId } : undefined,
    orderBy: { order: "asc" },
    include: { _count: { select: { cards: true } } },
  });
  return NextResponse.json({ categories });
}

// POST — create a category
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const maxOrder = await db.category.aggregate({
      _max: { order: true },
      where: { pageId: body.pageId },
    });
    const category = await db.category.create({
      data: {
        pageId: body.pageId,
        slug: body.slug || body.title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        title: body.title,
        subtitle: body.subtitle || null,
        description: body.description || null,
        icon: body.icon || "📁",
        color: body.color || "primary",
        visible: body.visible !== false,
        published: body.published !== false,
        order: body.order ?? (maxOrder._max.order ?? -1) + 1,
      },
    });
    return NextResponse.json({ category }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to create category" }, { status: 500 });
  }
}

// PUT ?id=xxx — update a category
export async function PUT(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
    const body = await request.json();
    const category = await db.category.update({
      where: { id },
      data: {
        ...(body.slug !== undefined && { slug: body.slug }),
        ...(body.title !== undefined && { title: body.title }),
        ...(body.subtitle !== undefined && { subtitle: body.subtitle }),
        ...(body.description !== undefined && { description: body.description }),
        ...(body.icon !== undefined && { icon: body.icon }),
        ...(body.color !== undefined && { color: body.color }),
        ...(body.visible !== undefined && { visible: body.visible }),
        ...(body.published !== undefined && { published: body.published }),
        ...(body.order !== undefined && { order: body.order }),
        ...(body.pageId !== undefined && { pageId: body.pageId }),
      },
    });
    return NextResponse.json({ category });
  } catch (error) {
    return NextResponse.json({ error: "Failed to update category" }, { status: 500 });
  }
}

// DELETE ?id=xxx — delete a category (cascades cards)
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
    await db.category.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete category" }, { status: 500 });
  }
}
