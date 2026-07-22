import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// POST /api/admin/bulk — perform an action on multiple items
// body: { type: "page"|"category"|"card", ids: string[], action: string }
export async function POST(request: NextRequest) {
  try {
    const { type, ids, action } = await request.json();
    if (!Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json({ error: "ids array required" }, { status: 400 });
    }
    const model = type === "page" ? db.page : type === "category" ? db.category : db.card;
    const data: Record<string, unknown> = {};
    switch (action) {
      case "delete":
        await model.deleteMany({ where: { id: { in: ids } } });
        break;
      case "hide":
        data.visible = false;
        await model.updateMany({ where: { id: { in: ids } }, data });
        break;
      case "show":
        data.visible = true;
        await model.updateMany({ where: { id: { in: ids } }, data });
        break;
      case "publish":
        data.published = true;
        await model.updateMany({ where: { id: { in: ids } }, data });
        break;
      case "unpublish":
        data.published = false;
        await model.updateMany({ where: { id: { in: ids } }, data });
        break;
      case "archive":
        data.archived = true;
        await db.card.updateMany({ where: { id: { in: ids } }, data });
        break;
      case "restore":
        data.archived = false;
        await db.card.updateMany({ where: { id: { in: ids } }, data });
        break;
      default:
        return NextResponse.json({ error: "Unknown action" }, { status: 400 });
    }
    return NextResponse.json({ success: true, count: ids.length });
  } catch (error) {
    return NextResponse.json({ error: "Bulk action failed" }, { status: 500 });
  }
}
