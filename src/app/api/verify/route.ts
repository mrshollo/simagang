import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(request: Request) {
  const baseUrl = (process.env.NEXTAUTH_URL || "https://simagang.marsx.id").replace(/\/$/, "");
  const { searchParams } = new URL(request.url);
  const token = searchParams.get("token");

  if (!token) {
    return NextResponse.redirect(`${baseUrl}/login?error=Token tidak valid`);
  }

  try {
    const verificationToken = await prisma.verificationToken.findUnique({
      where: { token },
    });

    if (!verificationToken) {
      return NextResponse.redirect(`${baseUrl}/login?error=Token tidak valid atau sudah kadaluarsa`);
    }

    if (verificationToken.expires < new Date()) {
      // Clean up expired token
      await prisma.verificationToken.delete({ where: { token } });
      return NextResponse.redirect(`${baseUrl}/login?error=Token sudah kadaluarsa`);
    }

    // Update user and clean up token in transaction
    await prisma.$transaction([
      prisma.user.update({
        where: { email: verificationToken.email },
        data: { isVerified: true },
      }),
      prisma.verificationToken.delete({
        where: { token },
      }),
    ]);

    return NextResponse.redirect(`${baseUrl}/login?verified=true`);
  } catch (error) {
    console.error("Verification error:", error);
    return NextResponse.redirect(`${baseUrl}/login?error=Gagal verifikasi email`);
  }
}
