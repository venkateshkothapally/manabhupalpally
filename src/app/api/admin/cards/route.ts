import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { seedIfEmpty } from "@/lib/content";

// GET /api/admin/cards?categoryId=xxx&pageId=xxx&q=xxx — list cards
export async function GET(request: NextRequest) {
  await seedIfEmpty();
  const { searchParams } = new URL(request.url);
  const categoryId = searchParams.get("categoryId");
  const pageId = searchParams.get("pageId");
  const q = searchParams.get("q");
  const cards = await db.card.findMany({
    where: {
      ...(categoryId && { categoryId }),
      ...(pageId && { pageId }),
      ...(q && {
        OR: [
          { title: { contains: q } },
          { description: { contains: q } },
          { subtitle: { contains: q } },
        ],
      }),
    },
    orderBy: [{ priority: "asc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ cards });
}

// POST — create a card
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.pageId || !body.categoryId || !body.title) {
      return NextResponse.json(
        { error: "pageId, categoryId and title are required" },
        { status: 400 }
      );
    }
    const card = await db.card.create({
      data: {
        pageId: body.pageId,
        categoryId: body.categoryId,
        title: body.title,
        subtitle: body.subtitle || null,
        description: body.description || null,
        image: body.image || null,
        icon: body.icon || null,
        link: body.link || "#",
        buttonText: body.buttonText || null,
        action: body.action || null,
        badge: body.badge || null,
        featured: body.featured || false,
        popular: body.popular || false,
        isNew: body.isNew || false,
        verified: body.verified || false,
        priority: body.priority ?? 0,
        visible: body.visible !== false,
        published: body.published !== false,
        archived: body.archived || false,
        tags: Array.isArray(body.tags) ? body.tags.join("|") : body.tags || "",
        keywords: Array.isArray(body.keywords) ? body.keywords.join("|") : body.keywords || "",
      },
    });
    return NextResponse.json({ card }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to create card" }, { status: 500 });
  }
}

// PUT ?id=xxx — update a card
export async function PUT(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
    const body = await request.json();
    const card = await db.card.update({
      where: { id },
      data: {
        ...(body.title !== undefined && { title: body.title }),
        ...(body.subtitle !== undefined && { subtitle: body.subtitle }),
        ...(body.description !== undefined && { description: body.description }),
        ...(body.image !== undefined && { image: body.image }),
        ...(body.icon !== undefined && { icon: body.icon }),
        ...(body.link !== undefined && { link: body.link }),
        ...(body.buttonText !== undefined && { buttonText: body.buttonText }),
        ...(body.action !== undefined && { action: body.action }),
        ...(body.badge !== undefined && { badge: body.badge }),
        ...(body.featured !== undefined && { featured: body.featured }),
        ...(body.popular !== undefined && { popular: body.popular }),
        ...(body.isNew !== undefined && { isNew: body.isNew }),
        ...(body.verified !== undefined && { verified: body.verified }),
        ...(body.priority !== undefined && { priority: body.priority }),
        ...(body.visible !== undefined && { visible: body.visible }),
        ...(body.published !== undefined && { published: body.published }),
        ...(body.archived !== undefined && { archived: body.archived }),
        ...(body.tags !== undefined && {
          tags: Array.isArray(body.tags) ? body.tags.join("|") : body.tags,
        }),
        ...(body.keywords !== undefined && {
          keywords: Array.isArray(body.keywords) ? body.keywords.join("|") : body.keywords,
        }),
        ...(body.categoryId !== undefined && { categoryId: body.categoryId }),
        ...(body.pageId !== undefined && { pageId: body.pageId }),
      },
    });
    return NextResponse.json({ card });
  } catch (error) {
    return NextResponse.json({ error: "Failed to update card" }, { status: 500 });
  }
}

// DELETE ?id=xxx — delete a card
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
    await db.card.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete card" }, { status: 500 });
  }
}
