import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { seedIfEmpty } from "@/lib/content";

// GET /api/admin/pages — list all pages (with category + card counts)
export async function GET() {
  await seedIfEmpty();
  const pages = await db.page.findMany({
    orderBy: { order: "asc" },
    include: {
      _count: { select: { categories: true } },
      categories: {
        orderBy: { order: "asc" },
        include: { _count: { select: { cards: true } } },
      },
    },
  });
  return NextResponse.json({ pages });
}

// POST /api/admin/pages — create a page
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const maxOrder = await db.page.aggregate({ _max: { order: true } });
    const page = await db.page.create({
      data: {
        slug: body.slug || body.title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        title: body.title,
        subtitle: body.subtitle || null,
        description: body.description || null,
        icon: body.icon || "📄",
        color: body.color || "primary",
        isHome: body.isHome || false,
        visible: body.visible !== false,
        published: body.published !== false,
        order: body.order ?? (maxOrder._max.order ?? -1) + 1,
      },
    });
    return NextResponse.json({ page }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to create page" }, { status: 500 });
  }
}

// PUT /api/admin/pages?id=xxx — update a page
export async function PUT(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
    const body = await request.json();
    const page = await db.page.update({
      where: { id },
      data: {
        ...(body.slug !== undefined && { slug: body.slug }),
        ...(body.title !== undefined && { title: body.title }),
        ...(body.subtitle !== undefined && { subtitle: body.subtitle }),
        ...(body.description !== undefined && { description: body.description }),
        ...(body.icon !== undefined && { icon: body.icon }),
        ...(body.color !== undefined && { color: body.color }),
        ...(body.isHome !== undefined && { isHome: body.isHome }),
        ...(body.visible !== undefined && { visible: body.visible }),
        ...(body.published !== undefined && { published: body.published }),
        ...(body.order !== undefined && { order: body.order }),
      },
    });
    return NextResponse.json({ page });
  } catch (error) {
    return NextResponse.json({ error: "Failed to update page" }, { status: 500 });
  }
}

// DELETE /api/admin/pages?id=xxx — delete a page (cascades categories + cards)
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
    await db.page.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete page" }, { status: 500 });
  }
}
