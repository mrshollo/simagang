"use server";

import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function updateProfile(formData: FormData) {
  const session = await getServerSession(authOptions);

  if (!session || !session.user || !session.user.id) {
    return { error: "Anda belum login." };
  }

  const nik = formData.get("nik") as string;
  const asalKampus = formData.get("asalKampus") as string;
  const jurusan = formData.get("jurusan") as string;
  const noTelp = formData.get("noTelp") as string;
  const namaLengkap = formData.get("namaLengkap") as string;
  const ttl = formData.get("ttl") as string;
  const fileCv = formData.get("fileCv") as string;
  const fileSuratKampus = formData.get("fileSuratKampus") as string;
  const fileKtp = formData.get("fileKtp") as string;
  const fileKtm = formData.get("fileKtm") as string;

  if (!nik || !asalKampus || !jurusan || !noTelp || !namaLengkap || !ttl) {
    return { error: "Semua kolom wajib diisi." };
  }

  // Validasi format NIK (harus 16 digit angka)
  if (!/^\d{16}$/.test(nik)) {
    return { error: "NIK harus terdiri dari 16 digit angka." };
  }

  // Validasi format nomor WhatsApp (awalan +62, 62, atau 08)
  if (!/^(\+62|62|08)\d{7,12}$/.test(noTelp)) {
    return { error: "Nomor WhatsApp tidak valid. Gunakan format: 08xxx atau +62xxx." };
  }

  // Batasi panjang input teks
  if (namaLengkap.length > 100) return { error: "Nama terlalu panjang (maks 100 karakter)." };
  if (asalKampus.length > 150) return { error: "Nama kampus terlalu panjang (maks 150 karakter)." };
  if (jurusan.length > 100) return { error: "Jurusan terlalu panjang (maks 100 karakter)." };


  try {
    const currentUser = await prisma.user.findUnique({
      where: { id: session.user.id },
    });

    if (!currentUser) return { error: "User tidak ditemukan." };

    // Validasi NIK agar tidak double
    const existingNikUser = await prisma.user.findFirst({
      where: {
        nik,
        id: { not: session.user.id }
      }
    });

    if (existingNikUser) {
      return { error: "NIK KTP sudah terdaftar oleh pengguna lain. Silakan periksa kembali." };
    }

    // Validasi No. WA agar tidak double
    const existingWaUser = await prisma.user.findFirst({
      where: {
        noTelp,
        id: { not: session.user.id }
      }
    });

    if (existingWaUser) {
      return { error: "Nomor WhatsApp sudah terdaftar oleh pengguna lain. Silakan periksa kembali." };
    }

    const dataBaru = {
      nik,
      asalKampus,
      jurusan,
      noTelp,
      namaLengkap,
      ttl,
      ...(fileCv && { fileCv }),
      ...(fileSuratKampus && { fileSuratKampus }),
      ...(fileKtp && { fileKtp }),
      ...(fileKtm && { fileKtm }),
    };

    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        ...dataBaru,
        profileLogs: {
          create: {
            dataSebelumnya: JSON.stringify(currentUser),
            dataBaru: JSON.stringify(dataBaru),
          }
        }
      },
    });

    revalidatePath("/mahasiswa/profile");
    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: "Gagal menyimpan profil." };
  }
}

export async function updateFileDirectly(fieldName: "fileCv" | "fileSuratKampus" | "fileKtp" | "fileKtm" | "fotoProfile", fileUrl: string) {
  const session = await getServerSession(authOptions);

  if (!session || !session.user || !session.user.id) {
    return { error: "Anda belum login." };
  }

  try {
    const currentUser = await prisma.user.findUnique({
      where: { id: session.user.id },
    });

    const dataBaru = { [fieldName]: fileUrl };

    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        ...dataBaru,
        profileLogs: currentUser ? {
          create: {
            dataSebelumnya: JSON.stringify(currentUser),
            dataBaru: JSON.stringify(dataBaru),
          }
        } : undefined
      },
    });

    revalidatePath("/mahasiswa/");
    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: `Gagal menyimpan file ${fieldName}.` };
  }
}

export async function revertProfile(logId: string) {
  const session = await getServerSession(authOptions);

  if (!session || !session.user || !session.user.id) {
    return { error: "Anda belum login." };
  }

  try {
    const log = await prisma.profileUpdateLog.findUnique({
      where: { id: logId },
    });

    if (!log || log.userId !== session.user.id) {
      return { error: "Log tidak ditemukan atau bukan milik Anda." };
    }

    const dataSebelumnya = JSON.parse(log.dataSebelumnya);

    // Ambil field yang valid saja
    const validData: any = {};
    const allowedFields = ["nik", "asalKampus", "jurusan", "noTelp", "namaLengkap", "ttl", "fileCv", "fileSuratKampus", "fileKtp", "fileKtm", "fotoProfile"];
    for (const field of allowedFields) {
      if (dataSebelumnya[field] !== undefined) {
        validData[field] = dataSebelumnya[field];
      }
    }

    // Catat log balik sebagai proses revert
    const currentUser = await prisma.user.findUnique({ where: { id: session.user.id } });

    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        ...validData,
        profileLogs: {
          create: {
            dataSebelumnya: JSON.stringify(currentUser),
            dataBaru: JSON.stringify({ ...validData, revertedFrom: logId }),
          }
        }
      },
    });

    revalidatePath("/mahasiswa/profile");
    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: "Gagal me-revert profil." };
  }
}
