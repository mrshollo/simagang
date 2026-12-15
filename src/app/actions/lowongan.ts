"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function createLowongan(formData: FormData, dinasId: string) {
  const session = await getServerSession(authOptions);
  if (!session || !["SUPER_ADMIN", "ADMIN_DINAS"].includes(session.user.role)) {
    return { error: "Akses ditolak." };
  }

  // Admin dinas hanya boleh membuat lowongan untuk dinas mereka sendiri
  const effectiveDinasId = session.user.role === "SUPER_ADMIN" ? dinasId : session.user.dinasId;
  if (!effectiveDinasId) {
    return { error: "Dinas tidak valid." };
  }

  const posisi = formData.get("posisi") as string;
  const deskripsi = formData.get("deskripsi") as string;
  const kuota = parseInt(formData.get("kuota") as string, 10);

  if (!posisi || !deskripsi || isNaN(kuota)) {
    return { error: "Semua field harus diisi dengan benar" };
  }

  if (kuota < 0) {
    return { error: "Kuota tidak boleh negatif." };
  }

  try {
    await prisma.lowongan.create({
      data: {
        posisi,
        deskripsi,
        kuota,
        dinasId: effectiveDinasId,
      },
    });

    revalidatePath("/admin-dinas");
    revalidatePath("/admin-dinas/lowongan");
    revalidatePath("/super-admin");
    revalidatePath("/super-admin/lowongan");
    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: "Gagal menyimpan data lowongan" };
  }
}

export async function updateLowongan(id: string, formData: FormData, dinasId: string) {
  const session = await getServerSession(authOptions);
  if (!session || !["SUPER_ADMIN", "ADMIN_DINAS"].includes(session.user.role)) {
    return { error: "Akses ditolak." };
  }

  // Admin dinas hanya boleh update lowongan milik dinasnya
  const effectiveDinasId = session.user.role === "SUPER_ADMIN" ? dinasId : session.user.dinasId;
  if (!effectiveDinasId) {
    return { error: "Dinas tidak valid." };
  }

  const posisi = formData.get("posisi") as string;
  const deskripsi = formData.get("deskripsi") as string;
  const kuota = parseInt(formData.get("kuota") as string, 10);

  if (!posisi || !deskripsi || isNaN(kuota)) {
    return { error: "Semua field harus diisi dengan benar" };
  }

  if (kuota < 0) {
    return { error: "Kuota tidak boleh negatif." };
  }

  try {
    await prisma.lowongan.update({
      where: { id, dinasId: effectiveDinasId },
      data: { posisi, deskripsi, kuota },
    });
    revalidatePath("/admin-dinas");
    revalidatePath("/admin-dinas/lowongan");
    revalidatePath("/super-admin");
    revalidatePath("/super-admin/lowongan");
    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: "Gagal mengupdate data lowongan" };
  }
}

export async function deleteLowongan(id: string, dinasId: string) {
  const session = await getServerSession(authOptions);
  if (!session || !["SUPER_ADMIN", "ADMIN_DINAS"].includes(session.user.role)) {
    return { error: "Akses ditolak." };
  }

  // Admin dinas hanya boleh hapus lowongan milik dinasnya
  const effectiveDinasId = session.user.role === "SUPER_ADMIN" ? dinasId : session.user.dinasId;
  if (!effectiveDinasId) {
    return { error: "Dinas tidak valid." };
  }

  try {
    await prisma.lowongan.delete({
      where: { id, dinasId: effectiveDinasId },
    });
    revalidatePath("/admin-dinas");
    revalidatePath("/admin-dinas/lowongan");
    revalidatePath("/super-admin");
    revalidatePath("/super-admin/lowongan");
    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: "Gagal menghapus data lowongan" };
  }
}

export async function getPendaftarByLowonganId(lowonganId: string) {
  const session = await getServerSession(authOptions);
  
  if (!session || !["SUPER_ADMIN", "ADMIN_DINAS", "ADMIN_KESBANGPOL"].includes(session.user.role)) {
    return { error: "Akses ditolak" };
  }

  try {
    const lowongan = await prisma.lowongan.findUnique({ where: { id: lowonganId } });
    if (!lowongan) return { error: "Lowongan tidak ditemukan" };

    if (["ADMIN_DINAS", "ADMIN_KESBANGPOL"].includes(session.user.role) && lowongan.dinasId !== session.user.dinasId) {
      return { error: "Akses ditolak ke data instansi lain" };
    }

    const pendaftaran = await prisma.pendaftaran.findMany({
      where: { lowonganId },
      include: {
        user: {
          select: { namaLengkap: true, asalKampus: true, jurusan: true, jenjangPendidikan: true }
        }
      },
      orderBy: { createdAt: "desc" }
    });
    
    return { pendaftaran };
  } catch (error) {
    console.error(error);
    return { error: "Gagal mengambil data pendaftar" };
  }
}

export async function importBatchLowongan(data: { posisi: string, kuota: number, deskripsi: string, dinasId?: string }[]) {
  const session = await getServerSession(authOptions);
  if (!session || !["SUPER_ADMIN", "ADMIN_DINAS", "ADMIN_KESBANGPOL"].includes(session.user.role)) {
    return { error: "Akses ditolak." };
  }

  const userDinasId = session.user.dinasId;
  const isSuperAdmin = session.user.role === "SUPER_ADMIN";

  try {
    const validData = data
      .map(d => ({
        ...d,
        dinasId: isSuperAdmin ? (d.dinasId || userDinasId) : userDinasId,
      }))
      .filter(d => d.posisi && d.posisi.trim() !== "" && d.dinasId);

    if (validData.length === 0) return { error: "Tidak ada data lowongan yang valid untuk diimport." };

    // Validasi kuota tidak negatif
    const hasInvalidKuota = validData.some(d => isNaN(d.kuota) || d.kuota < 0);
    if (hasInvalidKuota) {
      return { error: "Kuota tidak boleh bernilai negatif." };
    }

    await prisma.lowongan.createMany({
      data: validData.map(d => ({
        posisi: d.posisi.trim(),
        kuota: Number(d.kuota) || 1,
        deskripsi: d.deskripsi ? d.deskripsi.trim() : "Tugas dan fungsi unit kerja",
        dinasId: d.dinasId!,
        isOpen: true
      })),
      skipDuplicates: true,
    });

    revalidatePath("/super-admin");
    revalidatePath("/super-admin/manajemen-lowongan");
    revalidatePath("/admin-dinas/lowongan");
    revalidatePath("/admin-dinas");
    
    return { success: true, count: validData.length };
  } catch (error) {
    console.error(error);
    return { error: "Gagal mengimport data lowongan" };
  }
}