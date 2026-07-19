import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { seedIfEmpty } from "@/lib/content";

// GET /api/admin/articles?pageSlug=xxx&q=xxx — list articles
export async function GET(request: NextRequest) {
  await seedIfEmpty();
  const { searchParams } = new URL(request.url);
  const pageSlug = searchParams.get("pageSlug");
  const q = searchParams.get("q");
  const articles = await db.article.findMany({
    where: {
      ...(pageSlug && { pageSlug }),
      ...(q && {
        OR: [
          { title: { contains: q } },
          { description: { contains: q } },
          { category: { contains: q } },
          { tags: { contains: q } },
        ],
      }),
    },
    orderBy: [{ featured: "desc" }, { publishDate: "desc" }, { order: "asc" }],
  });
  return NextResponse.json({ articles });
}

// POST — create an article
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.title) return NextResponse.json({ error: "Title required" }, { status: 400 });
    const slug = body.slug || body.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const article = await db.article.create({
      data: {
        slug,
        title: body.title,
        description: body.description || null,
        content: body.content || null,
        pageSlug: body.pageSlug || "news",
        category: body.category || null,
        tags: Array.isArray(body.tags) ? body.tags.join("|") : body.tags || "",
        featuredImage: body.featuredImage || null,
        images: JSON.stringify(body.images || []),
        status: body.status || "published",
        author: body.author || "Admin",
        publishDate: body.publishDate ? new Date(body.publishDate) : new Date(),
        seoTitle: body.seoTitle || null,
        seoDescription: body.seoDescription || null,
        featured: body.featured || false,
        order: body.order || 0,
      },
    });
    return NextResponse.json({ article }, { status: 201 });
  } catch (error) {
    console.error("Article create error:", error);
    return NextResponse.json({ error: "Failed to create article" }, { status: 500 });
  }
}

// PUT ?id=xxx — update an article
export async function PUT(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
    const body = await request.json();
    const article = await db.article.update({
      where: { id },
      data: {
        ...(body.slug !== undefined && { slug: body.slug }),
        ...(body.title !== undefined && { title: body.title }),
        ...(body.description !== undefined && { description: body.description }),
        ...(body.content !== undefined && { content: body.content }),
        ...(body.pageSlug !== undefined && { pageSlug: body.pageSlug }),
        ...(body.category !== undefined && { category: body.category }),
        ...(body.tags !== undefined && { tags: Array.isArray(body.tags) ? body.tags.join("|") : body.tags }),
        ...(body.featuredImage !== undefined && { featuredImage: body.featuredImage }),
        ...(body.images !== undefined && { images: JSON.stringify(body.images) }),
        ...(body.status !== undefined && { status: body.status }),
        ...(body.author !== undefined && { author: body.author }),
        ...(body.publishDate !== undefined && { publishDate: new Date(body.publishDate) }),
        ...(body.seoTitle !== undefined && { seoTitle: body.seoTitle }),
        ...(body.seoDescription !== undefined && { seoDescription: body.seoDescription }),
        ...(body.featured !== undefined && { featured: body.featured }),
        ...(body.order !== undefined && { order: body.order }),
      },
    });
    return NextResponse.json({ article });
  } catch (error) {
    console.error("Article update error:", error);
    return NextResponse.json({ error: "Failed to update article" }, { status: 500 });
  }
}

// DELETE ?id=xxx — delete an article
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
    await db.article.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete article" }, { status: 500 });
  }
}
