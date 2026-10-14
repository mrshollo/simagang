"use server";

import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function getFaqs() {
  return await prisma.faq.findMany({
    orderBy: { urutan: 'asc' }
  });
}

export async function createFaq(data: { pertanyaan: string; jawaban: string; isActive?: boolean; urutan?: number }) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "SUPER_ADMIN") {
    return { error: "Unauthorized" };
  }

  try {
    const newFaq = await prisma.faq.create({
      data: {
        pertanyaan: data.pertanyaan,
        jawaban: data.jawaban,
        isActive: data.isActive ?? true,
        urutan: data.urutan ?? 0
      }
    });
    revalidatePath("/super-admin/faq");
    revalidatePath("/");
    return { success: true, data: newFaq };
  } catch (error: any) {
    console.error("Create FAQ error:", error);
    return { error: "Failed to create FAQ" };
  }
}

export async function updateFaq(id: string, data: { pertanyaan?: string; jawaban?: string; isActive?: boolean; urutan?: number }) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "SUPER_ADMIN") {
    return { error: "Unauthorized" };
  }

  try {
    const updated = await prisma.faq.update({
      where: { id },
      data
    });
    revalidatePath("/super-admin/faq");
    revalidatePath("/");
    return { success: true, data: updated };
  } catch (error: any) {
    console.error("Update FAQ error:", error);
    return { error: "Failed to update FAQ" };
  }
}

export async function deleteFaq(id: string) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "SUPER_ADMIN") {
    return { error: "Unauthorized" };
  }

  try {
    await prisma.faq.delete({ where: { id } });
    revalidatePath("/super-admin/faq");
    revalidatePath("/");
    return { success: true };
  } catch (error: any) {
    console.error("Delete FAQ error:", error);
    return { error: "Failed to delete FAQ" };
  }
}
