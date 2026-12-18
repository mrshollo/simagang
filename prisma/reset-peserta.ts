import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

/**
 * Reset seluruh data peserta, pendaftaran, perizinan, log aktivitas, dan token.
 * Data master (Dinas, Lowongan, FAQ, SystemConfig, dan akun Admin) tetap dipertahankan.
 */
async function main() {
  const result = await prisma.$transaction(async (tx) => {
    const perizinanKesbangpol = await tx.perizinanKesbangpol.deleteMany();
    const permohonanPindah = await tx.permohonanPindah.deleteMany();
    const pendaftaran = await tx.pendaftaran.deleteMany();
    const profileUpdateLog = await tx.profileUpdateLog.deleteMany();
    const authLog = await tx.authLog.deleteMany();
    const notification = await tx.notification.deleteMany();
    const verificationToken = await tx.verificationToken.deleteMany();
    const passwordResetToken = await tx.passwordResetToken.deleteMany();
    const mahasiswa = await tx.user.deleteMany({
      where: { role: "MAHASISWA" },
    });
    const resetCounter = await tx.dinas.updateMany({
      data: { counterSurat: 0 },
    });

    return {
      deleted: {
        perizinanKesbangpol: perizinanKesbangpol.count,
        permohonanPindah: permohonanPindah.count,
        pendaftaran: pendaftaran.count,
        profileUpdateLog: profileUpdateLog.count,
        authLog: authLog.count,
        notification: notification.count,
        verificationToken: verificationToken.count,
        passwordResetToken: passwordResetToken.count,
        mahasiswa: mahasiswa.count,
      },
      resetCounterDinas: resetCounter.count,
    };
  });

  console.log("Reset data peserta selesai:");
  console.log(JSON.stringify(result, null, 2));
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error("Gagal reset data:", e);
    await prisma.$disconnect();
    process.exit(1);
  });
