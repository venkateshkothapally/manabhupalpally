import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const { email, categories } = await request.json();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address" },
        { status: 400 }
      );
    }

    const existing = await db.subscriber.findUnique({
      where: { email },
    });

    if (existing) {
      return NextResponse.json(
        { message: "You are already subscribed!", subscribed: true },
        { status: 200 }
      );
    }

    await db.subscriber.create({
      data: {
        email,
        categories: categories || "all",
      },
    });

    return NextResponse.json(
      { message: "Successfully subscribed to job alerts!", subscribed: true },
      { status: 201 }
    );
  } catch (error) {
    console.error("Subscription error:", error);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const count = await db.subscriber.count();
    return NextResponse.json({ count });
  } catch (error) {
    return NextResponse.json({ count: 0 });
  }
}
