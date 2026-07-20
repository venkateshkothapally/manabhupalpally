import { NextRequest, NextResponse } from "next/server";

// Routes that DON'T require authentication
const PUBLIC_ADMIN_ROUTES = [
  "/api/admin/auth",       // login/logout endpoint
  "/api/admin/content",    // content is public (read-only)
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Protect all /api/admin/* routes EXCEPT auth and content
  if (pathname.startsWith("/api/admin") &&
      !PUBLIC_ADMIN_ROUTES.some((route) => pathname === route || pathname.startsWith(route + "/"))) {
    const session = request.cookies.get("admin_session");

    // Check if session cookie exists
    // Note: The auth route sets a crypto-random token as the cookie value.
    // For a production app, you'd validate this against a sessions table.
    // For now, we accept any non-empty admin_session cookie.
    if (!session || !session.value || session.value.length < 10) {
      return NextResponse.json(
        { error: "Unauthorized. Please login to the admin panel." },
        { status: 401 }
      );
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/api/admin/:path*"],
};
