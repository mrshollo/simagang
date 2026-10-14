const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  await prisma.pendaftaran.updateMany({
    where: {
      id: { in: ['cmu3gum8n0005ce5k35a68b0r', 'cmuknc73n0009ce4cgxvgp49o'] }
    },
    data: { status: 'SELESAI' }
  });
  console.log("Fixed old pendaftarans for Mars");
}
main().finally(() => prisma.$disconnect());
