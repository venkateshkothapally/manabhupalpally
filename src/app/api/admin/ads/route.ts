import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { seedIfEmpty } from "@/lib/content";

export async function GET() {
  await seedIfEmpty();
  const ads = await db.advertisement.findMany({ orderBy: { order: "asc" } });
  return NextResponse.json({ ads });
}
export async function POST(request: NextRequest) {
  const body = await request.json();
  const ad = await db.advertisement.create({ data: { title: body.title, imageUrl: body.imageUrl || null, link: body.link || "#", position: body.position || "sidebar", active: body.active !== false, order: body.order ?? 0 } });
  return NextResponse.json({ ad }, { status: 201 });
}
export async function PUT(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  const body = await request.json();
  const ad = await db.advertisement.update({ where: { id }, data: { ...(body.title !== undefined && { title: body.title }), ...(body.imageUrl !== undefined && { imageUrl: body.imageUrl }), ...(body.link !== undefined && { link: body.link }), ...(body.position !== undefined && { position: body.position }), ...(body.active !== undefined && { active: body.active }), ...(body.order !== undefined && { order: body.order }) } });
  return NextResponse.json({ ad });
}
export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  await db.advertisement.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
