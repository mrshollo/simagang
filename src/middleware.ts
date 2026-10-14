import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;
    const baseUrl = (process.env.NEXTAUTH_URL || "https://simagang.marsx.id").replace(/\/$/, "");

    if (!token) {
      return NextResponse.redirect(new URL("/login", baseUrl));
    }

    if (path.startsWith("/super-admin") && token.role !== "SUPER_ADMIN") {
      return NextResponse.redirect(new URL("/", baseUrl));
    }

    if (path.startsWith("/admin-dinas") && !["ADMIN_DINAS", "ADMIN_KESBANGPOL"].includes(token.role)) {
      return NextResponse.redirect(new URL("/", baseUrl));
    }

    if (path.startsWith("/mahasiswa") && token.role !== "MAHASISWA") {
      return NextResponse.redirect(new URL("/", baseUrl));
    }

    if (path.startsWith("/admin-kesbangpol") && token.role !== "ADMIN_KESBANGPOL") {
      return NextResponse.redirect(new URL("/", baseUrl));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
);

export const config = {
  matcher: [
    "/super-admin/:path*",
    "/admin-dinas/:path*",
    "/mahasiswa/:path*",
    "/admin-kesbangpol/:path*",
    "/dokumen/:path*",
  ],
};
