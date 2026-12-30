"use server";

import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { StatusDaftar } from "@prisma/client";
import { sendPendaftaranStatusEmail } from "@/lib/mail";

export async function createPendaftaran(data: {
  lowonganId: string;
}) {
  const session = await getServerSession(authOptions);

  if (!session || !session.user || session.user.role !== "MAHASISWA") {
    return { error: "Akses ditolak. Anda harus login sebagai Mahasiswa." };
  }

  // Cek apakah profil sudah lengkap
  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user || !user.nik || !user.ttl || !user.fileCv || !user.fileSuratKampus || !user.fileKtp || !user.fileKtm) {
    return { error: "Profil belum lengkap. Silakan lengkapi profil dan dokumen Anda terlebih dahulu." };
  }

  if (user.statusMagang === "AKTIF_MAGANG") {
    return { error: "Anda sedang menjalani masa magang aktif dan tidak dapat melamar posisi baru." };
  }

  // Cek apakah mahasiswa memiliki lamaran yang masih berjalan (PENDING/REVIEW) di lowongan ini
  // Atau jika dia DITERIMA di lowongan ini tapi status magangnya bukan SELESAI_MAGANG
  const existing = await prisma.pendaftaran.findFirst({
    where: {
      userId: session.user.id,
      lowonganId: data.lowonganId,
      status: {
        in: ["PENDING", "REVIEW", "DITERIMA"]
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  if (existing) {
    if (existing.status === "DITERIMA" && user.statusMagang === "SELESAI_MAGANG") {
      // Jika dia pernah diterima di lowongan ini dan sudah selesai magang, biarkan dia melamar lagi (misal untuk periode baru)
    } else {
      return { error: "Anda sudah memiliki lamaran aktif (Pending/Review/Diterima) untuk posisi ini." };
    }
  }

  try {
    await prisma.pendaftaran.create({
      data: {
        userId: session.user.id,
        lowonganId: data.lowonganId,
        fileCv: user.fileCv!,
        fileSuratKampus: user.fileSuratKampus!,
        fileKtp: user.fileKtp,
        fileKtm: user.fileKtm,
        status: "PENDING",
      },
    });

    revalidatePath("/mahasiswa/lowongan");
    revalidatePath("/mahasiswa/pendaftaran");
    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: "Gagal mengirim pendaftaran." };
  }
}

export async function updateStatusPendaftaran(data: {
  pendaftaranId: string;
  status: StatusDaftar;
  catatanDinas?: string;
  tanggalMulai?: Date | null;
  tanggalSelesai?: Date | null;
}) {
  const session = await getServerSession(authOptions);

  if (!session || !["ADMIN_DINAS", "ADMIN_KESBANGPOL", "SUPER_ADMIN"].includes(session.user.role)) {
    return { error: "Akses ditolak." };
  }

  try {
    let pendaftaranInfo: any = null;

    const result = await prisma.$transaction(async (tx) => {
      // Verifikasi pendaftaran dan kunci baris Lowongan untuk mencegah race condition
      const pendaftaran = await tx.pendaftaran.findUnique({
        where: { id: data.pendaftaranId },
        include: { lowongan: { include: { dinas: true } }, user: true },
      });

      if (!pendaftaran) {
        return { error: "Pendaftaran tidak ditemukan." };
      }
      pendaftaranInfo = pendaftaran;
      
      if (["ADMIN_DINAS", "ADMIN_KESBANGPOL"].includes(session.user.role) && pendaftaran.lowongan.dinasId !== session.user.dinasId) {
        return { error: "Anda tidak memiliki akses ke pendaftaran ini." };
      }

      // Logika Kuota
      const statusLama = pendaftaran.status;
      const statusBaru = data.status;

      if (statusBaru === "DITERIMA" && statusLama !== "DITERIMA") {
        if (pendaftaran.lowongan.kuota <= 0) {
          return { error: "Kuota untuk lowongan ini sudah penuh!" };
        }
        // Kurangi kuota
        await tx.lowongan.update({
          where: { id: pendaftaran.lowonganId },
          data: { kuota: { decrement: 1 } },
        });
      } else if (statusLama === "DITERIMA" && statusBaru !== "DITERIMA") {
        // Kembalikan kuota jika sebelumnya diterima lalu dibatalkan/ditolak
        await tx.lowongan.update({
          where: { id: pendaftaran.lowonganId },
          data: { kuota: { increment: 1 } },
        });
      }

      await tx.pendaftaran.update({
        where: { id: data.pendaftaranId },
        data: {
          status: statusBaru,
          catatanDinas: data.catatanDinas,
          ...(statusBaru === "DITERIMA" && data.tanggalMulai ? { tanggalMulai: data.tanggalMulai } : {}),
          ...(statusBaru === "DITERIMA" && data.tanggalSelesai ? { tanggalSelesai: data.tanggalSelesai } : {}),
        },
      });

      if (statusBaru === "DITERIMA") {
        await tx.user.update({
          where: { id: pendaftaran.userId },
          data: { statusMagang: "AKTIF_MAGANG" }
        });

        // Otomatisasi Kesbangpol
        const existingKesbangpol = await tx.perizinanKesbangpol.findUnique({
          where: { pendaftaranId: data.pendaftaranId }
        });

        if (!existingKesbangpol) {
          await tx.perizinanKesbangpol.create({
            data: {
              pendaftaranId: data.pendaftaranId,
              fileSuratPenerimaanDinas: `/dokumen/surat-penerimaan/${data.pendaftaranId}`,
              fileKtm: pendaftaran.user.fileKtm || "TIDAK_ADA",
              fileKtp: pendaftaran.user.fileKtp || "TIDAK_ADA",
              fileSuratPernyataan: `/dokumen/surat-pernyataan/${data.pendaftaranId}`,
              status: "PENDING"
            }
          });
        }
      } else if ((statusLama as string) === "DITERIMA" && (statusBaru as string) !== "DITERIMA") {
        // Jika dibatalkan dari DITERIMA, kembalikan status magang user jika mereka tidak punya pendaftaran DITERIMA lain
        // (Sederhananya kita kembalikan ke BELUM_MAGANG)
        await tx.user.update({
          where: { id: pendaftaran.userId },
          data: { statusMagang: "BELUM_MAGANG" }
        });
      }

      if (statusBaru !== statusLama) {
        await tx.notification.create({
          data: {
            userId: pendaftaran.userId,
            title: `Status Lamaran ${statusBaru}`,
            message: `Status lamaran Anda untuk posisi ${pendaftaran.lowongan.posisi} telah berubah menjadi ${statusBaru}. ${data.catatanDinas ? 'Silakan cek catatan instansi.' : ''}`,
            link: "/mahasiswa/pendaftaran"
          }
        });
      }

      return { success: true };
    });

    if (result && "success" in result && result.success && pendaftaranInfo && pendaftaranInfo.user?.email) {
      if (data.status !== pendaftaranInfo.status) {
        sendPendaftaranStatusEmail({
          email: pendaftaranInfo.user.email,
          namaMhs: pendaftaranInfo.user.namaLengkap || "Mahasiswa",
          posisi: pendaftaranInfo.lowongan.posisi,
          namaDinas: pendaftaranInfo.lowongan.dinas?.namaDinas || "Instansi",
          status: data.status,
          catatan: data.catatanDinas,
          tanggalMulai: data.tanggalMulai,
          tanggalSelesai: data.tanggalSelesai,
          pendaftaranId: pendaftaranInfo.id,
        }).catch((err) => console.error("Error sending pendaftaran email:", err));
      }
    }

    return result;
  } catch (error) {
    console.error(error);
    return { error: "Gagal memperbarui status pendaftaran." };
  } finally {
    revalidatePath("/admin-dinas/pendaftaran");
    revalidatePath("/super-admin/pendaftaran");
    revalidatePath("/mahasiswa/lowongan");
  }
}

export async function selesaiMagangAction(pendaftaranId: string) {
  const session = await getServerSession(authOptions);

  if (!session || !["ADMIN_DINAS", "ADMIN_KESBANGPOL", "SUPER_ADMIN"].includes(session.user.role)) {
    return { error: "Akses ditolak." };
  }

  try {
    const pendaftaran = await prisma.pendaftaran.findUnique({
      where: { id: pendaftaranId },
      include: {
        user: true,
        lowongan: { include: { dinas: true } },
      },
    });

    if (!pendaftaran) return { error: "Pendaftaran tidak ditemukan" };

    // ADMIN_DINAS hanya boleh menyelesaikan pendaftaran di dinasnya sendiri
    if (
      session.user.role === "ADMIN_DINAS" &&
      (!session.user.dinasId || pendaftaran.lowongan.dinasId !== session.user.dinasId)
    ) {
      return { error: "Anda tidak memiliki izin untuk mengubah pendaftaran dari dinas lain." };
    }

    await prisma.$transaction([
      prisma.pendaftaran.update({
        where: { id: pendaftaranId },
        data: { status: "SELESAI" }
      }),
      prisma.user.update({
        where: { id: pendaftaran.userId },
        data: {
          statusMagang: "SELESAI_MAGANG",
          fileSuratKampus: null, // Reset surat pengantar
        },
      })
    ]);

    if (pendaftaran.user?.email) {
      sendPendaftaranStatusEmail({
        email: pendaftaran.user.email,
        namaMhs: pendaftaran.user.namaLengkap || "Mahasiswa",
        posisi: pendaftaran.lowongan.posisi,
        namaDinas: pendaftaran.lowongan.dinas?.namaDinas || "Instansi",
        status: "SELESAI",
        pendaftaranId: pendaftaran.id,
      }).catch((err) => console.error("Error sending selesai magang email:", err));
    }

    revalidatePath("/admin-dinas/pendaftaran");
    revalidatePath("/super-admin/pendaftaran");
    revalidatePath("/super-admin/users/mahasiswa");
    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: "Gagal menyelesaikan status magang." };
  }
}

export async function cancelPendaftaran(pendaftaranId: string) {
  const session = await getServerSession(authOptions);

  if (!session || !session.user || session.user.role !== "MAHASISWA") {
    return { error: "Akses ditolak." };
  }

  try {
    const pendaftaran = await prisma.pendaftaran.findUnique({
      where: { id: pendaftaranId },
      include: { lowongan: true },
    });

    if (!pendaftaran) {
      return { error: "Pendaftaran tidak ditemukan." };
    }

    if (session.user.role === "MAHASISWA" && pendaftaran.userId !== session.user.id) {
      return { error: "Data pendaftaran tidak ditemukan atau Anda tidak memiliki akses." };
    }

    if (["ADMIN_DINAS", "ADMIN_KESBANGPOL"].includes(session.user.role) && pendaftaran.lowongan.dinasId !== session.user.dinasId) {
      return { error: "Anda tidak memiliki akses ke pendaftaran ini." };
    }

    if (pendaftaran.status !== "PENDING") {
      return { error: "Pendaftaran tidak dapat dibatalkan karena sudah dalam proses review atau memiliki status akhir." };
    }

    await prisma.pendaftaran.update({
      where: { id: pendaftaranId },
      data: { status: "DIBATALKAN" }
    });

    revalidatePath("/mahasiswa/pendaftaran");
    revalidatePath("/mahasiswa/pendaftaran");
    revalidatePath("/admin-dinas/pendaftaran");
    revalidatePath("/super-admin/pendaftaran");
    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: "Gagal membatalkan pendaftaran." };
  }
}
