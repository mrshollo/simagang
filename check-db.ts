import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const lowongans = await prisma.lowongan.findMany({
    include: {
      pendaftaran: {
        include: { user: true }
      }
    }
  });

  for (const l of lowongans) {
    if (l.pendaftaran.length > 0) {
      console.log(`\nLowongan: ${l.posisi} (ID: ${l.id}) - Kuota: ${l.kuota}`);
      for (const p of l.pendaftaran) {
        console.log(`  Pendaftaran: ${p.id} | Status: ${p.status} | User: ${p.user.namaLengkap} | User Status Magang: ${p.user.statusMagang}`);
      }
    }
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
