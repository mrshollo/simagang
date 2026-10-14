"use server";

import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function createDinas(formData: FormData) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "SUPER_ADMIN") {
    return { error: "Akses ditolak. Hanya Super Admin yang dapat mengelola data dinas." };
  }

  const namaDinas = formData.get("namaDinas") as string;
  const deskripsi = formData.get("deskripsi") as string;

  if (!namaDinas) {
    return { error: "Nama dinas harus diisi" };
  }

  try {
    await prisma.dinas.create({
      data: {
        namaDinas,
        deskripsi,
      },
    });

    revalidatePath("/super-admin");
    revalidatePath("/super-admin/dinas");
    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: "Gagal menyimpan data dinas" };
  }
}

export async function updateDinas(id: string, formData: FormData) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "SUPER_ADMIN") {
    return { error: "Akses ditolak. Hanya Super Admin yang dapat mengelola data dinas." };
  }

  const namaDinas = formData.get("namaDinas") as string;
  const deskripsi = formData.get("deskripsi") as string;

  if (!namaDinas) {
    return { error: "Nama dinas harus diisi" };
  }

  try {
    await prisma.dinas.update({
      where: { id },
      data: {
        namaDinas,
        deskripsi,
      },
    });

    revalidatePath("/super-admin");
    revalidatePath("/super-admin/dinas");
    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: "Gagal memperbarui data dinas" };
  }
}

export async function deleteDinas(id: string) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "SUPER_ADMIN") {
    return { error: "Akses ditolak. Hanya Super Admin yang dapat menghapus data dinas." };
  }

  try {
    // Check if Dinas has dependencies (admins or lowongans)
    const dinas = await prisma.dinas.findUnique({
      where: { id },
      include: {
        _count: {
          select: { admin: true, lowongan: true }
        }
      }
    });

    if (!dinas) {
      return { error: "Dinas tidak ditemukan" };
    }

    if (dinas._count.admin > 0 || dinas._count.lowongan > 0) {
      return {
        error: `Gagal menghapus! Dinas ini masih memiliki ${dinas._count.admin} admin dan ${dinas._count.lowongan} lowongan. Hapus atau pindahkan data terkait terlebih dahulu.`
      };
    }

    await prisma.dinas.delete({
      where: { id },
    });

    revalidatePath("/super-admin");
    revalidatePath("/super-admin/dinas");
    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: "Terjadi kesalahan saat menghapus data dinas" };
  }
}

export async function updatePengaturanSurat(dinasId: string, formData: FormData) {
  const session = await getServerSession(authOptions);
  if (!session || !["SUPER_ADMIN", "ADMIN_DINAS"].includes(session.user.role)) {
    return { error: "Akses ditolak." };
  }

  // Admin dinas hanya boleh update pengaturan dinas mereka sendiri
  if (session.user.role === "ADMIN_DINAS" && session.user.dinasId !== dinasId) {
    return { error: "Anda tidak memiliki akses untuk mengubah pengaturan dinas lain." };
  }

  const kodeInstansi = formData.get("kodeInstansi") as string;
  const formatNomorSurat = formData.get("formatNomorSurat") as string;
  const namaKepalaDinas = formData.get("namaKepalaDinas") as string;
  const nipKepalaDinas = formData.get("nipKepalaDinas") as string;
  const jabatanKepalaDinas = formData.get("jabatanKepalaDinas") as string;
  const pangkatKepalaDinas = formData.get("pangkatKepalaDinas") as string;

  try {
    await prisma.dinas.update({
      where: { id: dinasId },
      data: {
        kodeInstansi,
        formatNomorSurat,
        namaKepalaDinas,
        nipKepalaDinas,
        jabatanKepalaDinas,
        pangkatKepalaDinas,
      },
    });

    revalidatePath("/admin-dinas/pengaturan");
    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: "Gagal menyimpan pengaturan surat" };
  }
}

export async function importBatchDinas(data: { namaDinas: string; deskripsi?: string }[]) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "SUPER_ADMIN") {
    return { error: "Akses ditolak. Hanya Super Admin yang dapat mengimport dinas." };
  }

  try {
    const validData = data.filter(d => d.namaDinas && d.namaDinas.trim() !== "");
    if (validData.length === 0) return { error: "Tidak ada data dinas yang valid untuk diimport." };

    await prisma.dinas.createMany({
      data: validData.map(d => ({
        namaDinas: d.namaDinas,
        deskripsi: d.deskripsi || null,
      })),
      skipDuplicates: true,
    });

    revalidatePath("/super-admin");
    revalidatePath("/super-admin/dinas");
    
    return { success: true, count: validData.length };
  } catch (error) {
    console.error(error);
    return { error: "Gagal mengimport data dinas" };
  }
}