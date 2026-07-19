import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { seedIfEmpty, getSettings } from "@/lib/content";
import crypto from "crypto";

// GET /api/admin/auth — check if admin user exists, create default if not
export async function GET() {
  await seedIfEmpty();
  const count = await db.adminUser.count();
  if (count === 0) {
    const settings = await getSettings();
    await db.adminUser.create({
      data: {
        username: settings.adminUsername || "admin",
        passwordHash: hashPassword(settings.adminPassword || "admin123"),
      },
    });
  }
  return NextResponse.json({ hasAdmin: true });
}

// POST /api/admin/auth — login
export async function POST(request: NextRequest) {
  try {
    const { username, password, remember } = await request.json();
    if (!username || !password) {
      return NextResponse.json({ error: "Username and password required" }, { status: 400 });
    }
    await seedIfEmpty();
    // Ensure admin user exists
    let admin = await db.adminUser.findUnique({ where: { username } });
    if (!admin) {
      const settings = await getSettings();
      if (username === (settings.adminUsername || "admin") && password === (settings.adminPassword || "admin123")) {
        admin = await db.adminUser.create({
          data: { username, passwordHash: hashPassword(password) },
        });
      } else {
        return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
      }
    } else {
      if (admin.passwordHash !== hashPassword(password)) {
        return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
      }
    }
    // Generate a session token
    const token = crypto.randomBytes(32).toString("hex");
    const expiry = remember ? 30 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000; // 30 days or 1 day
    const response = NextResponse.json({ success: true, username: admin.username, token });
    response.cookies.set("admin_session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: expiry / 1000,
      path: "/",
    });
    return response;
  } catch (error) {
    console.error("Auth error:", error);
    return NextResponse.json({ error: "Login failed" }, { status: 500 });
  }
}

// DELETE /api/admin/auth — logout
export async function DELETE() {
  const response = NextResponse.json({ success: true });
  response.cookies.delete("admin_session");
  return response;
}

// PUT /api/admin/auth — change password
export async function PUT(request: NextRequest) {
  try {
    const { currentPassword, newPassword } = await request.json();
    if (!currentPassword || !newPassword) {
      return NextResponse.json({ error: "Current and new passwords required" }, { status: 400 });
    }
    const admin = await db.adminUser.findFirst();
    if (!admin) return NextResponse.json({ error: "No admin user" }, { status: 404 });
    if (admin.passwordHash !== hashPassword(currentPassword)) {
      return NextResponse.json({ error: "Current password incorrect" }, { status: 401 });
    }
    await db.adminUser.update({ where: { id: admin.id }, data: { passwordHash: hashPassword(newPassword) } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Failed to change password" }, { status: 500 });
  }
}

function hashPassword(pwd: string): string {
  return crypto.createHash("sha256").update(pwd).digest("hex");
}
