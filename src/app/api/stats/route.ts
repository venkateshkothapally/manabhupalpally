import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const subscriberCount = await db.subscriber.count();
    return NextResponse.json({
      subscribers: subscriberCount,
    });
  } catch (error) {
    return NextResponse.json({ subscribers: 0 });
  }
}
