"use server";

import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function logAuthActivity(action: "LOGIN" | "LOGOUT", userAgent?: string, ipAddress?: string) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) return { success: false, error: "No active session" };

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { id: true },
    });

    if (!user) return { success: false, error: "User not found" };

    await prisma.authLog.create({
      data: {
        userId: user.id,
        action,
        userAgent: userAgent || "Unknown Device",
        ipAddress: ipAddress || "Unknown IP",
      },
    });

    return { success: true };
  } catch (error) {
    console.error("Failed to log auth activity:", error);
    return { success: false, error: "Failed to log activity" };
  }
}

export async function getMyAuthLogs() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) return { success: false, data: [] };

    const logs = await prisma.authLog.findMany({
      where: { user: { email: session.user.email } },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    return { success: true, data: logs };
  } catch (error) {
    console.error("Failed to get my auth logs:", error);
    return { success: false, data: [] };
  }
}

export async function getAllAuthLogs(limit = 100) {
  try {
    const session = await getServerSession(authOptions);
    if (session?.user?.role !== "SUPER_ADMIN") {
      return { success: false, error: "Unauthorized", data: [] };
    }

    const logs = await prisma.authLog.findMany({
      orderBy: { createdAt: "desc" },
      take: limit,
      include: {
        user: {
          select: {
            namaLengkap: true,
            email: true,
            role: true,
          }
        }
      }
    });

    return { success: true, data: logs };
  } catch (error) {
    console.error("Failed to get all auth logs:", error);
    return { success: false, error: "Failed to fetch logs", data: [] };
  }
}
