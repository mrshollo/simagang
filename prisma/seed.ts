import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const password = await bcrypt.hash('password123', 10)

  // 1. Create Super Admin
  const superAdmin = await prisma.user.upsert({
    where: { email: 'superadmin@bekasikab.go.id' },
    update: {},
    create: {
      email: 'superadmin@bekasikab.go.id',
      password,
      namaLengkap: 'Super Administrator',
      role: 'SUPER_ADMIN',
    },
  })
  console.log('Super Admin created:', superAdmin.email)

  // 2. Create Dinas
  // First check if it exists so we can use dynamic id if needed, or just create it with a fixed id.
  let dinasKominfo = await prisma.dinas.findFirst({
    where: { namaDinas: 'Diskominfosantik Kabupaten Bekasi' }
  })

  if (!dinasKominfo) {
    dinasKominfo = await prisma.dinas.create({
      data: {
        namaDinas: 'Diskominfosantik Kabupaten Bekasi',
        deskripsi: 'Dinas Komunikasi, Informatika, Persandian dan Statistik',
      },
    })
  }
  console.log('Dinas created:', dinasKominfo.namaDinas)

  // 3. Create Admin Dinas
  const adminDinas = await prisma.user.upsert({
    where: { email: 'admin.kominfo@bekasikab.go.id' },
    update: {},
    create: {
      email: 'admin.kominfo@bekasikab.go.id',
      password,
      namaLengkap: 'Admin Kominfo',
      role: 'ADMIN_DINAS',
      dinasId: dinasKominfo.id,
    },
  })
  console.log('Admin Dinas created:', adminDinas.email)

  // 4. Create Mahasiswa
  const mahasiswa = await prisma.user.upsert({
    where: { email: 'mahasiswa@gmail.com' },
    update: {},
    create: {
      email: 'mahasiswa@gmail.com',
      password,
      namaLengkap: 'Budi Mahasiswa',
      role: 'MAHASISWA',
    },
  })
  console.log('Mahasiswa created:', mahasiswa.email)

  // 4b. Create Dinas Kesbangpol
  let dinasKesbangpol = await prisma.dinas.findFirst({
    where: { namaDinas: 'Badan Kesatuan Bangsa dan Politik Kabupaten Bekasi' }
  })

  if (!dinasKesbangpol) {
    dinasKesbangpol = await prisma.dinas.create({
      data: {
        namaDinas: 'Badan Kesatuan Bangsa dan Politik Kabupaten Bekasi',
        deskripsi: 'Badan Kesatuan Bangsa dan Politik',
      },
    })
  }
  console.log('Dinas Kesbangpol created:', dinasKesbangpol.namaDinas)

  // 4c. Create Admin Kesbangpol
  const adminKesbangpol = await prisma.user.upsert({
    where: { email: 'admin.kesbangpol@bekasikab.go.id' },
    update: { dinasId: dinasKesbangpol.id },
    create: {
      email: 'admin.kesbangpol@bekasikab.go.id',
      password,
      namaLengkap: 'Admin Kesbangpol',
      role: 'ADMIN_KESBANGPOL',
      dinasId: dinasKesbangpol.id,
    },
  })
  console.log('Admin Kesbangpol created:', adminKesbangpol.email)

  // 5. Create Sample Lowongan
  const lowonganCount = await prisma.lowongan.count({
    where: { dinasId: dinasKominfo.id }
  })

  if (lowonganCount === 0) {
    const lowongan = await prisma.lowongan.create({
      data: {
        posisi: 'Frontend Developer Intern',
        kuota: 3,
        deskripsi: 'Magang sebagai Frontend Developer menggunakan React dan Next.js',
        isOpen: true,
        dinasId: dinasKominfo.id
      }
    })
    console.log('Sample Lowongan created:', lowongan.posisi)
  }
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
