"use server";

import prisma from "@/lib/prisma";
import { StatusPerizinan, Role } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { sendKesbangpolNotificationEmail } from "@/lib/mail";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

export async function submitPerizinanKesbangpol(data: {
  pendaftaranId: string;
  fileSuratPenerimaanDinas: string;
  fileKtm: string;
  fileKtp: string;
  fileSuratPernyataan: string;
}) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== Role.MAHASISWA) {
      return { success: false, error: "Unauthorized" };
    }

    const pendaftaran = await prisma.pendaftaran.findUnique({
      where: { id: data.pendaftaranId }
    });

    if (!pendaftaran || pendaftaran.userId !== session.user.id) {
      return { success: false, error: "Unauthorized: Bukan data Anda" };
    }

    const existing = await prisma.perizinanKesbangpol.findUnique({
      where: { pendaftaranId: data.pendaftaranId }
    });

    if (existing) {
      return { success: false, error: "Pengajuan perizinan sudah ada" };
    }

    const perizinan = await prisma.perizinanKesbangpol.create({
      data: {
        pendaftaranId: data.pendaftaranId,
        fileSuratPenerimaanDinas: data.fileSuratPenerimaanDinas,
        fileKtm: data.fileKtm,
        fileKtp: data.fileKtp,
        fileSuratPernyataan: data.fileSuratPernyataan,
        status: StatusPerizinan.PENDING
      }
    });

    revalidatePath("/(dashboard)/mahasiswa/pendaftaran");
    return { success: true, data: perizinan };
  } catch (error: any) {
    console.error("Error submitting perizinan:", error);
    return { success: false, error: error.message || "Gagal mengajukan perizinan" };
  }
}

export async function getSemuaPerizinanKesbangpol() {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== Role.ADMIN_KESBANGPOL) {
      return { success: false, error: "Unauthorized" };
    }

    const data = await prisma.perizinanKesbangpol.findMany({
      include: {
        pendaftaran: {
          include: {
            user: true,
            lowongan: {
              include: {
                dinas: true
              }
            }
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    });
    return { success: true, data };
  } catch (error: any) {
    console.error("Error get perizinan:", error);
    return { success: false, error: "Gagal mengambil data perizinan" };
  }
}

export async function updateStatusPerizinan(
  id: string, 
  status: StatusPerizinan, 
  fileSuratDinasKesbangpol?: string,
  catatan?: string
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== Role.ADMIN_KESBANGPOL) {
      return { success: false, error: "Unauthorized" };
    }

    const updated = await prisma.perizinanKesbangpol.update({
      where: { id },
      data: {
        status,
        ...(fileSuratDinasKesbangpol && { fileSuratDinasKesbangpol }),
        ...(catatan && { catatan })
      },
      include: {
        pendaftaran: {
          include: {
            user: true,
            lowongan: {
              include: {
                dinas: true
              }
            }
          }
        }
      }
    });

    if (status === "DISETUJUI" || status === "DITOLAK") {
      const baseUrl = (process.env.NEXTAUTH_URL || "https://simagang.marsx.id").replace(/\/$/, "");
      const resolvedFileUrl = updated.fileSuratDinasKesbangpol?.trim() === "TERVERIFIKASI_SISTEM" 
        ? `${baseUrl}/dokumen/surat-izin-kesbangpol/${updated.pendaftaranId}`
        : updated.fileSuratDinasKesbangpol;

      // In-app notification
      await prisma.notification.create({
        data: {
          userId: updated.pendaftaran.user.id,
          title: `Perizinan Kesbangpol ${status}`,
          message: status === "DISETUJUI"
            ? `Pengajuan izin magang Anda untuk posisi ${updated.pendaftaran.lowongan.posisi} telah DISETUJUI oleh Kesbangpol.`
            : `Pengajuan izin magang Anda untuk posisi ${updated.pendaftaran.lowongan.posisi} DITOLAK oleh Kesbangpol.${updated.catatan ? ' Catatan: ' + updated.catatan : ''}`,
          link: "/mahasiswa/pendaftaran"
        }
      });

      await sendKesbangpolNotificationEmail(
        updated.pendaftaran.user.email,
        updated.pendaftaran.user.namaLengkap,
        status,
        resolvedFileUrl || undefined,
        updated.catatan || undefined
      );
    }

    revalidatePath("/(dashboard)/admin-kesbangpol/perizinan");
    return { success: true, data: updated };
  } catch (error: any) {
    console.error("Error updating perizinan status:", error);
    return { success: false, error: error.message || "Gagal mengupdate status" };
  }
}
