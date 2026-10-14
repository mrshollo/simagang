const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const lowongan = await prisma.lowongan.findMany({
    include: {
      _count: {
        select: {
          pendaftaran: {
            where: {
              status: 'DITERIMA',
              user: {
                statusMagang: { not: 'SELESAI_MAGANG' }
              }
            }
          }
        }
      }
    }
  });

  const pendaftar = await prisma.pendaftaran.findMany({
    select: {
      id: true,
      status: true,
      user: { select: { statusMagang: true } },
      lowongan: { select: { posisi: true, kuota: true } }
    }
  });

  console.log("LOWONGAN:");
  console.log(lowongan.map(l => ({ posisi: l.posisi, kuota: l.kuota, accepted: l._count.pendaftaran, sisa: l.kuota - l._count.pendaftaran })));
  
  console.log("\nPENDAFTAR:");
  console.log(pendaftar);
}

main().finally(() => prisma.$disconnect());
