import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { seedIfEmpty } from "@/lib/content";

export async function GET() {
  await seedIfEmpty();
  const newspapers = await db.newspaper.findMany({ orderBy: { order: "asc" } });
  return NextResponse.json({ newspapers });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const np = await db.newspaper.create({
      data: {
        name: body.name,
        logoUrl: body.logoUrl || null,
        websiteUrl: body.websiteUrl || "#",
        pdfUrl: body.pdfUrl || null,
        description: body.description || null,
        category: body.category || "english",
        language: body.language || "english",
        status: body.status || "published",
        order: body.order ?? 0,
      },
    });
    return NextResponse.json({ newspaper: np }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to create newspaper" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
    const body = await request.json();
    const np = await db.newspaper.update({
      where: { id },
      data: {
        ...(body.name !== undefined && { name: body.name }),
        ...(body.logoUrl !== undefined && { logoUrl: body.logoUrl }),
        ...(body.websiteUrl !== undefined && { websiteUrl: body.websiteUrl }),
        ...(body.pdfUrl !== undefined && { pdfUrl: body.pdfUrl }),
        ...(body.description !== undefined && { description: body.description }),
        ...(body.category !== undefined && { category: body.category }),
        ...(body.language !== undefined && { language: body.language }),
        ...(body.status !== undefined && { status: body.status }),
        ...(body.order !== undefined && { order: body.order }),
      },
    });
    return NextResponse.json({ newspaper: np });
  } catch (error) {
    return NextResponse.json({ error: "Failed to update" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
    await db.newspaper.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}
