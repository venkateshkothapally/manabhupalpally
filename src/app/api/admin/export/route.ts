import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getContent, seedIfEmpty } from "@/lib/content";

// GET /api/admin/export — full backup as JSON
export async function GET() {
  await seedIfEmpty();
  const content = await getContent(true);
  return NextResponse.json({
    exportedAt: new Date().toISOString(),
    version: 1,
    ...content,
  });
}

// POST /api/admin/export — import/restore from JSON backup
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { pages, settings } = body;
    if (!Array.isArray(pages)) {
      return NextResponse.json({ error: "Invalid backup format" }, { status: 400 });
    }

    // Restore settings
    if (settings && typeof settings === "object") {
      for (const [key, value] of Object.entries(settings)) {
        await db.setting.upsert({
          where: { key },
          create: { key, value: String(value) },
          update: { value: String(value) },
        });
      }
    }

    // Clear existing content and restore
    await db.card.deleteMany();
    await db.category.deleteMany();
    await db.page.deleteMany();

    for (const p of pages) {
      const page = await db.page.create({
        data: {
          slug: p.slug,
          title: p.title,
          subtitle: p.subtitle || null,
          description: p.description || null,
          icon: p.icon || "📄",
          color: p.color || "primary",
          isHome: p.isHome || false,
          visible: p.visible !== false,
          published: p.published !== false,
          order: p.order || 0,
        },
      });
      for (const c of p.categories || []) {
        const cat = await db.category.create({
          data: {
            pageId: page.id,
            slug: c.slug,
            title: c.title,
            subtitle: c.subtitle || null,
            description: c.description || null,
            icon: c.icon || "📁",
            color: c.color || "primary",
            visible: c.visible !== false,
            published: c.published !== false,
            order: c.order || 0,
          },
        });
        for (const card of c.cards || []) {
          await db.card.create({
            data: {
              pageId: page.id,
              categoryId: cat.id,
              title: card.title,
              subtitle: card.subtitle || null,
              description: card.description || null,
              image: card.image || null,
              icon: card.icon || null,
              link: card.link || "#",
              buttonText: card.buttonText || null,
              action: card.action || null,
              badge: card.badge || null,
              featured: card.featured || false,
              popular: card.popular || false,
              isNew: card.isNew || false,
              verified: card.verified || false,
              priority: card.priority || 0,
              visible: card.visible !== false,
              published: card.published !== false,
              archived: card.archived || false,
              tags: Array.isArray(card.tags) ? card.tags.join("|") : card.tags || "",
              keywords: Array.isArray(card.keywords) ? card.keywords.join("|") : card.keywords || "",
            },
          });
        }
      }
    }
    return NextResponse.json({ success: true, pagesImported: pages.length });
  } catch (error) {
    console.error("Import error:", error);
    return NextResponse.json({ error: "Import failed" }, { status: 500 });
  }
}
