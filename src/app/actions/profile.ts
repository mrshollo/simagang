"use server";

import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";

/** Hapus field sensitif (password hash) sebelum disimpan ke ProfileUpdateLog */
function sanitizeUserForLog<T extends Record<string, unknown>>(user: T | null): Record<string, unknown> {
  if (!user) return {};
  const copy = { ...user };
  delete copy.password;
  return copy;
}

export async function updateProfile(formData: FormData) {
  const session = await getServerSession(authOptions);

  if (!session || !session.user || !session.user.id) {
    return { error: "Anda belum login." };
  }

  const nik = formData.get("nik") as string;
  const asalKampus = formData.get("asalKampus") as string;
  const jurusan = formData.get("jurusan") as string;
  const jenjangPendidikan = (formData.get("jenjangPendidikan") as string) || "S1";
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
      jenjangPendidikan,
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
            dataSebelumnya: JSON.stringify(sanitizeUserForLog(currentUser)),
            dataBaru: JSON.stringify(dataBaru),
          }
        }
      },
    });

    // Batasi riwayat profil maksimal 5 catatan terakhir
    await pruneProfileLogs(session.user.id, 5);

    revalidatePath("/mahasiswa/profile");
    revalidatePath("/mahasiswa/profile/logs");
    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: "Gagal menyimpan profil." };
  }
}

/**
 * Membatasi riwayat pembaruan profil agar maksimal 5 catatan terakhir
 */
async function pruneProfileLogs(userId: string, maxLogs = 5) {
  try {
    const logs = await prisma.profileUpdateLog.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      select: { id: true }
    });

    if (logs.length > maxLogs) {
      const logsToDelete = logs.slice(maxLogs);
      await prisma.profileUpdateLog.deleteMany({
        where: { id: { in: logsToDelete.map(l => l.id) } }
      });
    }
  } catch (err) {
    console.error("Gagal membersihkan riwayat profil lama:", err);
  }
}

const ALLOWED_FILE_FIELDS = new Set<
  "fileCv" | "fileSuratKampus" | "fileKtp" | "fileKtm" | "fotoProfile"
>(["fileCv", "fileSuratKampus", "fileKtp", "fileKtm", "fotoProfile"]);

export async function updateFileDirectly(fieldName: "fileCv" | "fileSuratKampus" | "fileKtp" | "fileKtm" | "fotoProfile", fileUrl: string) {
  const session = await getServerSession(authOptions);

  if (!session || !session.user || !session.user.id) {
    return { error: "Anda belum login." };
  }

  // Runtime allowlist prevents mass-assignment to sensitive fields like `role`
  if (!ALLOWED_FILE_FIELDS.has(fieldName)) {
    return { error: "Field tidak valid." };
  }

  if (typeof fileUrl !== "string" || (!fileUrl.startsWith("https://") && !fileUrl.startsWith("/"))) {
    return { error: "URL file tidak valid." };
  }

  try {
    const currentUser = await prisma.user.findUnique({
      where: { id: session.user.id },
    });

    if (!currentUser) return { error: "User tidak ditemukan." };

    // Hindari log duplikat jika file url tidak berubah
    if ((currentUser as any)[fieldName] === fileUrl) {
      return { success: true };
    }

    const fieldLabels: Record<string, string> = {
      fileCv: "Curriculum Vitae (CV)",
      fileSuratKampus: "Surat Pengantar Sekolah/Kampus",
      fileKtp: "KTP",
      fileKtm: "KTM / Kartu Pelajar",
      fotoProfile: "Foto Profil"
    };

    const dataBaru = { 
      [fieldName]: fileUrl,
      fileType: fieldName,
      fileLabel: fieldLabels[fieldName] || fieldName,
      action: "UPDATE_FILE",
      updatedAt: new Date().toISOString()
    };

    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        [fieldName]: fileUrl,
        profileLogs: {
          create: {
            dataSebelumnya: JSON.stringify(sanitizeUserForLog(currentUser)),
            dataBaru: JSON.stringify(dataBaru),
          }
        }
      },
    });

    // Batasi riwayat profil hanya 5 catatan terbaru
    await pruneProfileLogs(session.user.id, 5);

    revalidatePath("/mahasiswa/profile");
    revalidatePath("/mahasiswa/profile/logs");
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
            dataSebelumnya: JSON.stringify(sanitizeUserForLog(currentUser)),
            dataBaru: JSON.stringify({ ...validData, revertedFrom: logId, action: "REVERT" }),
          }
        }
      },
    });

    // Batasi riwayat profil maksimal 5 catatan
    await pruneProfileLogs(session.user.id, 5);

    revalidatePath("/mahasiswa/profile");
    revalidatePath("/mahasiswa/profile/logs");
    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: "Gagal me-revert profil." };
  }
}

export async function changePasswordAction(data: {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}) {
  const session = await getServerSession(authOptions);

  if (!session || !session.user || !session.user.id) {
    return { error: "Sesi Anda telah berakhir. Silakan login kembali." };
  }

  const { currentPassword, newPassword, confirmPassword } = data;

  if (!currentPassword || !newPassword || !confirmPassword) {
    return { error: "Semua kolom kata sandi wajib diisi." };
  }

  if (newPassword.length < 8) {
    return { error: "Kata sandi baru minimal harus 8 karakter." };
  }

  if (newPassword !== confirmPassword) {
    return { error: "Konfirmasi kata sandi baru tidak cocok." };
  }

  if (currentPassword === newPassword) {
    return { error: "Kata sandi baru tidak boleh sama dengan kata sandi saat ini." };
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
    });

    if (!user) {
      return { error: "Pengguna tidak ditemukan." };
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return { error: "Kata sandi saat ini yang Anda masukkan tidak sesuai." };
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
      where: { id: user.id },
      data: { password: hashedPassword },
    });

    try {
      await prisma.notification.create({
        data: {
          userId: user.id,
          title: "Kata Sandi Berhasil Diperbarui",
          message: "Kata sandi akun Anda telah berhasil diperbarui. Jika Anda merasa tidak melakukan perubahan ini, segera hubungi admin.",
        },
      });
    } catch {
      // Ignored
    }

    revalidatePath("/mahasiswa/profile");
    revalidatePath("/admin-dinas/profile");

    return { success: true, message: "Kata sandi berhasil diperbarui!" };
  } catch (error) {
    console.error("Change password error:", error);
    return { error: "Terjadi kesalahan server saat memperbarui kata sandi." };
  }
}

export async function updateAdminProfile(data: {
  namaLengkap: string;
  noTelp?: string;
  fotoProfile?: string;
}) {
  const session = await getServerSession(authOptions);

  if (!session || !session.user || !session.user.id) {
    return { error: "Anda belum login." };
  }

  if (!["ADMIN_DINAS", "ADMIN_KESBANGPOL", "SUPER_ADMIN"].includes(session.user.role)) {
    return { error: "Akses ditolak." };
  }

  const { namaLengkap, noTelp, fotoProfile } = data;

  if (!namaLengkap || namaLengkap.trim().length === 0) {
    return { error: "Nama lengkap tidak boleh kosong." };
  }

  if (namaLengkap.length > 100) {
    return { error: "Nama terlalu panjang (maks 100 karakter)." };
  }

  if (noTelp && noTelp.trim() !== "") {
    if (!/^(\+62|62|08)\d{7,12}$/.test(noTelp.trim())) {
      return { error: "Nomor WhatsApp tidak valid. Gunakan format: 08xxx atau +62xxx." };
    }

    const existingWa = await prisma.user.findFirst({
      where: {
        noTelp: noTelp.trim(),
        id: { not: session.user.id },
      },
    });

    if (existingWa) {
      return { error: "Nomor WhatsApp sudah digunakan oleh pengguna lain." };
    }
  }

  try {
    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        namaLengkap: namaLengkap.trim(),
        noTelp: noTelp && noTelp.trim() !== "" ? noTelp.trim() : null,
        ...(fotoProfile !== undefined && { fotoProfile }),
      },
    });

    revalidatePath("/admin-dinas/profile");
    return { success: true, message: "Profil berhasil diperbarui!" };
  } catch (error) {
    console.error("Update admin profile error:", error);
    return { error: "Gagal memperbarui profil." };
  }
}

