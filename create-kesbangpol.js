const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash("password123", 10);
  
  // Create Dinas Kesbangpol if not exists
  let dinasKesbangpol = await prisma.dinas.findFirst({
    where: { namaDinas: { contains: "Kesatuan Bangsa" } }
  });

  if (!dinasKesbangpol) {
    dinasKesbangpol = await prisma.dinas.create({
      data: {
        namaDinas: "Badan Kesatuan Bangsa dan Politik",
        deskripsi: "Badan yang menangani urusan kesatuan bangsa dan politik.",
        kodeInstansi: "BAKESBANGPOL"
      }
    });
  }

  // Create Admin Kesbangpol user
  const user = await prisma.user.upsert({
    where: { email: "admin.kesbangpol@bekasikab.go.id" },
    update: { dinasId: dinasKesbangpol.id, role: "ADMIN_KESBANGPOL" },
    create: {
      email: "admin.kesbangpol@bekasikab.go.id",
      password: hashedPassword,
      namaLengkap: "Admin Kesbangpol Bekasi",
      role: "ADMIN_KESBANGPOL",
      dinasId: dinasKesbangpol.id
    }
  });

  console.log("Kesbangpol User:", user.email);
}

main().catch(console.error).finally(() => prisma.$disconnect());
