import { NextRequest, NextResponse } from "next/server";
import QRCode from "qrcode";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const text = searchParams.get("text") || "";
  const size = parseInt(searchParams.get("size") || "256", 10);

  if (!text) {
    return NextResponse.json(
      { error: "Missing 'text' parameter" },
      { status: 400 }
    );
  }

  try {
    const buffer = await QRCode.toBuffer(text, {
      width: size,
      margin: 2,
      color: { dark: "#000000", light: "#ffffff" },
    });
    return new NextResponse(buffer, {
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "public, max-age=86400",
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: "Failed to generate QR code" },
      { status: 500 }
    );
  }
}
