import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { seedIfEmpty } from "@/lib/content";

// GET /api/admin/analytics — dashboard statistics
export async function GET() {
  await seedIfEmpty();
  const [pages, categories, cards, articles, updates, social, newspapers, legal, subscribers, ads, bookmarks, history] = await Promise.all([
    db.page.count(),
    db.category.count(),
    db.card.count(),
    db.article.count(),
    db.latestUpdate.count(),
    db.socialLink.count(),
    db.newspaper.count(),
    db.legalPage.count(),
    db.subscriber.count(),
    db.advertisement.count(),
    db.bookmark.count(),
    db.history.count(),
  ]);
  // Cards by page
  const pagesWithCounts = await db.page.findMany({ include: { _count: { select: { categories: true } } } });
  const pageStats = pagesWithCounts.map((p) => ({ title: p.title, slug: p.slug, categories: p._count.categories }));
  // Recent history (last 10 visits)
  const recentHistory = await db.history.findMany({ orderBy: { createdAt: "desc" }, take: 10, select: { title: true, type: true, createdAt: true } });
  return NextResponse.json({
    totals: { pages, categories, cards, articles, updates, social, newspapers, legal, subscribers, ads, bookmarks, history },
    pageStats,
    recentHistory,
  });
}
