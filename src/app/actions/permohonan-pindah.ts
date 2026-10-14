"use server";

import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";

import { StatusDaftar } from "@prisma/client";
import { sendPermohonanPindahEmail } from "@/lib/mail";

export async function getLowonganForPindah(dinasId: string, currentLowonganId: string) {
  const session = await getServerSession(authOptions);

  if (!session || !session.user || session.user.role !== "MAHASISWA") {
    return { error: "Akses ditolak." };
  }

  try {
    const lowongan = await prisma.lowongan.findMany({
      where: {
        dinasId: dinasId,
        isOpen: true,
        kuota: { gt: 0 },
        id: { not: currentLowonganId }
      },
      select: {
        id: true,
        posisi: true,
        kuota: true
      }
    });

    return { lowongan };
  } catch (error) {
    console.error(error);
    return { error: "Gagal mengambil daftar lowongan." };
  }
}
export async function createPermohonanPindah(data: {
  lowonganAsalId: string;
  lowonganTujuanId: string;
  alasan: string;
}) {
  const session = await getServerSession(authOptions);

  if (!session || !session.user || session.user.role !== "MAHASISWA") {
    return { error: "Akses ditolak. Anda harus login sebagai Mahasiswa." };
  }

  try {
    // 1. Validasi Lowongan Asal dan Tujuan
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { statusMagang: true }
    });

    if (user?.statusMagang === "SELESAI_MAGANG") {
      return { error: "Anda tidak dapat mengajukan pindah divisi karena masa magang sudah selesai." };
    }

    const lowonganAsal = await prisma.lowongan.findUnique({
      where: { id: data.lowonganAsalId },
      include: { dinas: true }
    });

    const lowonganTujuan = await prisma.lowongan.findUnique({
      where: { id: data.lowonganTujuanId },
      include: { dinas: true }
    });

    if (!lowonganAsal || !lowonganTujuan) {
      return { error: "Lowongan asal atau tujuan tidak ditemukan." };
    }

    if (lowonganAsal.dinasId !== lowonganTujuan.dinasId) {
      return { error: "Perpindahan hanya bisa dilakukan ke divisi di instansi yang sama." };
    }

    if (lowonganTujuan.kuota <= 0) {
      return { error: "Kuota untuk divisi tujuan sudah penuh." };
    }

    // 2. Pastikan mahasiswa berstatus DITERIMA di lowonganAsal
    const pendaftaranAsal = await prisma.pendaftaran.findFirst({
      where: {
        userId: session.user.id,
        lowonganId: data.lowonganAsalId,
        status: "DITERIMA"
      }
    });

    if (!pendaftaranAsal) {
      return { error: "Anda tidak tercatat aktif di divisi asal yang dipilih." };
    }

    // 3. Pastikan tidak ada permohonan pindah yang masih PENDING
    const existingPermohonan = await prisma.permohonanPindah.findFirst({
      where: {
        userId: session.user.id,
        status: "PENDING"
      }
    });

    if (existingPermohonan) {
      return { error: "Anda masih memiliki permohonan pindah yang belum diproses." };
    }

    // 4. Buat Permohonan
    await prisma.permohonanPindah.create({
      data: {
        userId: session.user.id,
        lowonganAsalId: data.lowonganAsalId,
        lowonganTujuanId: data.lowonganTujuanId,
        alasan: data.alasan,
        status: "PENDING"
      }
    });

    revalidatePath("/mahasiswa/pendaftaran");
    revalidatePath("/admin-dinas/permohonan-pindah");

    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: "Gagal mengajukan pindah divisi." };
  }
}

export async function prosesPermohonanPindah(data: {
  permohonanId: string;
  isDisetujui: boolean;
  catatanDinas?: string;
}) {
  const session = await getServerSession(authOptions);

  if (!session || !["ADMIN_DINAS", "ADMIN_KESBANGPOL"].includes(session.user.role) || !session.user.dinasId) {
    return { error: "Akses ditolak." };
  }

  try {
    let permohonanInfo: any = null;

    const result = await prisma.$transaction(async (tx) => {
      const permohonan = await tx.permohonanPindah.findUnique({
        where: { id: data.permohonanId },
        include: {
          user: true,
          lowonganAsal: { include: { dinas: true } },
          lowonganTujuan: true,
        }
      });

      if (!permohonan || permohonan.lowonganAsal.dinasId !== session.user.dinasId) {
        return { error: "Data permohonan tidak ditemukan atau akses ditolak." };
      }

      permohonanInfo = permohonan;

      if (permohonan.status !== "PENDING") {
        return { error: "Permohonan ini sudah diproses sebelumnya." };
      }

      const isApproved = data.isDisetujui === true || String(data.isDisetujui) === "true";

      if (!isApproved) {
        // Jika ditolak, cukup ubah status
        await tx.permohonanPindah.update({
          where: { id: data.permohonanId },
          data: {
            status: "DITOLAK",
            catatanDinas: data.catatanDinas
          }
        });
        return { success: true };
      }

      // Jika disetujui
      // 1. Cek kuota tujuan lagi
      if (permohonan.lowonganTujuan.kuota <= 0) {
        return { error: "Kuota untuk divisi tujuan sudah penuh, tidak dapat menyetujui." };
      }

      // 2. Ubah status pendaftaran asal jadi DIPINDAHKAN
      const pendaftaranAsal = await tx.pendaftaran.findFirst({
        where: { userId: permohonan.userId, lowonganId: permohonan.lowonganAsalId, status: "DITERIMA" }
      });

      if (!pendaftaranAsal) {
        return { error: "Data pendaftaran asal tidak valid." };
      }

      await tx.pendaftaran.update({
        where: { id: pendaftaranAsal.id },
        data: { status: "DIPINDAHKAN" }
      });

      // 3. Buat pendaftaran baru di tujuan (status DITERIMA)
      await tx.pendaftaran.create({
        data: {
          userId: permohonan.userId,
          lowonganId: permohonan.lowonganTujuanId,
          status: "DITERIMA",
          fileCv: pendaftaranAsal.fileCv,
          fileSuratKampus: pendaftaranAsal.fileSuratKampus,
          fileKtp: pendaftaranAsal.fileKtp,
          fileKtm: pendaftaranAsal.fileKtm,
          tanggalMulai: pendaftaranAsal.tanggalMulai,
          tanggalSelesai: pendaftaranAsal.tanggalSelesai,
          catatanDinas: "Dipindahkan dari divisi " + permohonan.lowonganAsal.posisi + ". Catatan: " + (data.catatanDinas || "-")
        }
      });

      // 4. Update Kuota
      await tx.lowongan.update({
        where: { id: permohonan.lowonganAsalId },
        data: { kuota: { increment: 1 } }
      });

      await tx.lowongan.update({
        where: { id: permohonan.lowonganTujuanId },
        data: { kuota: { decrement: 1 } }
      });

      // 5. Update Status Permohonan
      await tx.permohonanPindah.update({
        where: { id: data.permohonanId },
        data: {
          status: "DISETUJUI",
          catatanDinas: data.catatanDinas
        }
      });

      return { success: true };
    });

    if (result && "success" in result && result.success && permohonanInfo?.user) {
      const isApproved = data.isDisetujui === true || String(data.isDisetujui) === "true";
      const statusText = isApproved ? "DISETUJUI" : "DITOLAK";

      // In-app notification
      await prisma.notification.create({
        data: {
          userId: permohonanInfo.user.id,
          title: `Permohonan Pindah ${statusText}`,
          message: isApproved
            ? `Permohonan pindah divisi Anda dari ${permohonanInfo.lowonganAsal.posisi} ke ${permohonanInfo.lowonganTujuan.posisi} telah DISETUJUI.`
            : `Permohonan pindah divisi Anda dari ${permohonanInfo.lowonganAsal.posisi} ke ${permohonanInfo.lowonganTujuan.posisi} DITOLAK.${data.catatanDinas ? ' Catatan: ' + data.catatanDinas : ''}`,
          link: "/mahasiswa/permohonan-pindah"
        }
      });

      if (permohonanInfo.user.email) {
        sendPermohonanPindahEmail({
          email: permohonanInfo.user.email,
          namaMhs: permohonanInfo.user.namaLengkap || "Mahasiswa",
          status: statusText,
          lowonganAsal: permohonanInfo.lowonganAsal.posisi,
          lowonganTujuan: permohonanInfo.lowonganTujuan.posisi,
          namaDinas: permohonanInfo.lowonganAsal.dinas?.namaDinas || "Instansi",
          catatan: data.catatanDinas,
        }).catch((err) => console.error("Error sending permohonan pindah email:", err));
      }
    }

    return result;
  } catch (error) {
    console.error(error);
    return { error: "Gagal memproses permohonan." };
  } finally {
    revalidatePath("/admin-dinas/permohonan-pindah");
    revalidatePath("/admin-dinas/pendaftaran");
    revalidatePath("/mahasiswa/pendaftaran");
  }
}
