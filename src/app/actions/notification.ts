"use server";

import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function getNotifications() {
  const session = await getServerSession(authOptions);
  if (!session) return [];

  return await prisma.notification.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 20
  });
}

export async function getUnreadNotificationCount() {
  const session = await getServerSession(authOptions);
  if (!session) return 0;

  return await prisma.notification.count({
    where: { userId: session.user.id, isRead: false }
  });
}

export async function markAsRead(id: string) {
  const session = await getServerSession(authOptions);
  if (!session) return;

  await prisma.notification.update({
    where: { id, userId: session.user.id },
    data: { isRead: true }
  });
}

export async function markAllAsRead() {
  const session = await getServerSession(authOptions);
  if (!session) return;

  await prisma.notification.updateMany({
    where: { userId: session.user.id, isRead: false },
    data: { isRead: true }
  });
}

/**
 * Internal helper — hanya boleh dipanggil dari server actions lain,
 * BUKAN dari client component secara langsung.
 * Fungsi ini tidak melakukan auth check karena dipakai oleh action yang sudah terverifikasi.
 */
export async function createNotificationInternal({
  userId,
  title,
  message,
  link
}: {
  userId: string;
  title: string;
  message: string;
  link?: string;
}) {
  return await prisma.notification.create({
    data: {
      userId,
      title,
      message,
      link
    }
  });
}

/**
 * Admin-only: membuat notifikasi untuk user tertentu.
 * Hanya bisa diakses oleh SUPER_ADMIN.
 */
export async function createAdminNotification({
  userId,
  title,
  message,
  link
}: {
  userId: string;
  title: string;
  message: string;
  link?: string;
}) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "SUPER_ADMIN") {
    return { error: "Akses ditolak." };
  }

  try {
    await prisma.notification.create({
      data: { userId, title, message, link }
    });
    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: "Gagal membuat notifikasi." };
  }
}
