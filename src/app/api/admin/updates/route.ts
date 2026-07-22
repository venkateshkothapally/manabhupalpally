import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { seedIfEmpty } from "@/lib/content";

export async function GET(request: NextRequest) {
  await seedIfEmpty();
  const { searchParams } = new URL(request.url);
  const pageSlug = searchParams.get("pageSlug");
  const updates = await db.latestUpdate.findMany({
    where: pageSlug ? { pageSlug } : undefined,
    orderBy: { priority: "asc" },
  });
  return NextResponse.json({ updates });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const update = await db.latestUpdate.create({
      data: {
        pageSlug: body.pageSlug || "jobs",
        title: body.title,
        description: body.description || null,
        link: body.link || "#",
        icon: body.icon || "📢",
        badge: body.badge || null,
        buttonText: body.buttonText || null,
        priority: body.priority ?? 0,
        visible: body.visible !== false,
        published: body.published !== false,
      },
    });
    return NextResponse.json({ update }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to create update" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
    const body = await request.json();
    const update = await db.latestUpdate.update({
      where: { id },
      data: {
        ...(body.pageSlug !== undefined && { pageSlug: body.pageSlug }),
        ...(body.title !== undefined && { title: body.title }),
        ...(body.description !== undefined && { description: body.description }),
        ...(body.link !== undefined && { link: body.link }),
        ...(body.icon !== undefined && { icon: body.icon }),
        ...(body.badge !== undefined && { badge: body.badge }),
        ...(body.buttonText !== undefined && { buttonText: body.buttonText }),
        ...(body.priority !== undefined && { priority: body.priority }),
        ...(body.visible !== undefined && { visible: body.visible }),
        ...(body.published !== undefined && { published: body.published }),
      },
    });
    return NextResponse.json({ update });
  } catch (error) {
    return NextResponse.json({ error: "Failed to update" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
    await db.latestUpdate.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}
