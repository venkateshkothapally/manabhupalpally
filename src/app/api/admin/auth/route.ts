import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { seedIfEmpty, getSettings } from "@/lib/content";
import { createHash, randomBytes } from "crypto";

// Synchronous SHA-256 hash using Node.js built-in crypto
function hashPassword(pwd: string): string {
  // Simple synchronous hash — for production use bcrypt
  return createHash("sha256").update(pwd + "|venkat-insights-salt").digest("hex");
}

function generateToken(): string {
  return randomBytes(32).toString("hex");
}

// GET /api/admin/auth — check if admin user exists, create default if not
export async function GET() {
  try {
    await seedIfEmpty();
    const count = await db.adminUser.count();
    if (count === 0) {
      const settings = await getSettings();
      await db.adminUser.create({
        data: {
          username: settings.adminUsername || "Admin",
          passwordHash: hashPassword(settings.adminPassword || "Venkat@83659"),
        },
      });
    }
    return NextResponse.json({ hasAdmin: true });
  } catch (error) {
    console.error("Auth GET error:", error);
    return NextResponse.json({ error: "Auth service error" }, { status: 500 });
  }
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
      if (username === (settings.adminUsername || "Admin") && password === (settings.adminPassword || "Venkat@83659")) {
        admin = await db.adminUser.create({
          data: { username, passwordHash: hashPassword(password) },
        });
      } else {
        return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
      }
    } else {
      const inputHash = hashPassword(password);
      if (admin.passwordHash !== inputHash) {
        return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
      }
    }
    // Generate a session token
    const token = generateToken();
    const expiry = remember ? 30 * 24 * 60 * 60 : 24 * 60 * 60; // 30 days or 1 day (in seconds)
    const response = NextResponse.json({ success: true, username: admin.username, token });
    response.cookies.set("admin_session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: expiry,
      path: "/",
    });
    return response;
  } catch (error) {
    console.error("Auth POST error:", error);
    return NextResponse.json({ error: "Login failed. Please try again." }, { status: 500 });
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
    const currentHash = hashPassword(currentPassword);
    if (admin.passwordHash !== currentHash) {
      return NextResponse.json({ error: "Current password incorrect" }, { status: 401 });
    }
    const newHash = hashPassword(newPassword);
    await db.adminUser.update({ where: { id: admin.id }, data: { passwordHash: newHash } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Password change error:", error);
    return NextResponse.json({ error: "Failed to change password" }, { status: 500 });
  }
}
