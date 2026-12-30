"use server";

import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { Role } from "@prisma/client";

export async function createUser(data: {
  namaLengkap: string;
  email: string;
  password?: string;
  role: Role;
  dinasId?: string;
}) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "SUPER_ADMIN") {
    return { error: "Akses ditolak." };
  }

  if (!data.email || !data.namaLengkap || !data.role) {
    return { error: "Data tidak lengkap." };
  }

  if (!data.password || data.password.trim().length < 8) {
    return { error: "Password harus diisi minimal 8 karakter." };
  }

  try {
    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) {
      return { error: "Email sudah digunakan." };
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);

    await prisma.user.create({
      data: {
        namaLengkap: data.namaLengkap,
        email: data.email,
        password: hashedPassword,
        role: data.role,
        ...((data.role === "ADMIN_DINAS" || data.role === "ADMIN_KESBANGPOL") && data.dinasId ? { dinasId: data.dinasId } : {}),
      },
    });

    revalidatePath("/super-admin/users/admin");
    revalidatePath("/super-admin/users/mahasiswa");
    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: "Gagal membuat pengguna." };
  }
}

export async function updateUser(userId: string, data: {
  namaLengkap: string;
  email: string;
  password?: string;
  role: Role;
  dinasId?: string;
  fotoProfile?: string;
}) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "SUPER_ADMIN") {
    return { error: "Akses ditolak." };
  }

  try {
    const updateData: any = {
      namaLengkap: data.namaLengkap,
      email: data.email,
      role: data.role,
      dinasId: (data.role === "ADMIN_DINAS" || data.role === "ADMIN_KESBANGPOL") ? data.dinasId || null : null,
      ...(data.fotoProfile !== undefined && { fotoProfile: data.fotoProfile }),
    };

    if (data.password && data.password.trim() !== "") {
      updateData.password = await bcrypt.hash(data.password, 10);
    }

    await prisma.user.update({
      where: { id: userId },
      data: updateData,
    });

    revalidatePath("/super-admin/users/admin");
    revalidatePath("/super-admin/users/mahasiswa");
    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: "Gagal memperbarui pengguna." };
  }
}

export async function updateMahasiswaPhoto(userId: string, fotoProfile: string) {
  const session = await getServerSession(authOptions);

  if (!session || !["SUPER_ADMIN", "ADMIN_DINAS", "ADMIN_KESBANGPOL"].includes(session.user.role)) {
    return { error: "Akses ditolak. Hanya Admin yang dapat memperbarui foto ini." };
  }

  if (typeof fotoProfile !== "string" || (!fotoProfile.startsWith("https://") && !fotoProfile.startsWith("/"))) {
    return { error: "URL foto tidak valid." };
  }

  try {
    if (session.user.role === "ADMIN_DINAS") {
      if (!session.user.dinasId) {
        return { error: "Akses ditolak." };
      }
      const student = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          role: true,
          dinasId: true,
          pendaftaran: {
            where: { lowongan: { dinasId: session.user.dinasId } },
            select: { id: true },
            take: 1,
          },
        },
      });
      if (
        !student ||
        student.role !== "MAHASISWA" ||
        (student.dinasId !== session.user.dinasId && student.pendaftaran.length === 0)
      ) {
        return { error: "Anda tidak memiliki izin untuk mengubah foto peserta dari dinas lain." };
      }
    }

    await prisma.user.update({
      where: { id: userId },
      data: { fotoProfile },
    });

    revalidatePath("/super-admin/users/mahasiswa");
    revalidatePath("/super-admin/pendaftaran");
    revalidatePath("/admin-dinas/peserta-aktif");
    revalidatePath("/admin-dinas/pendaftaran");
    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: "Gagal memperbarui foto profil." };
  }
}

export async function deleteUser(userId: string) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "SUPER_ADMIN") {
    return { error: "Akses ditolak." };
  }

  try {
    // Delete cascading automatically handled by prisma if configured, 
    // but we can manually delete profile logs and pendaftaran to be safe
    await prisma.profileUpdateLog.deleteMany({ where: { userId } });
    await prisma.pendaftaran.deleteMany({ where: { userId } });
    
    await prisma.user.delete({
      where: { id: userId },
    });

    revalidatePath("/super-admin/users/admin");
    revalidatePath("/super-admin/users/mahasiswa");
    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: "Gagal menghapus pengguna." };
  }
}
