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
      isVerified: true,
    },
  })
  console.log('Super Admin created:', superAdmin.email)

  // 2. Create Dinas
  let dinasKominfo = await prisma.dinas.findFirst({
    where: { namaDinas: 'Diskominfosantik Kabupaten Bekasi' }
  })

  if (!dinasKominfo) {
    dinasKominfo = await prisma.dinas.create({
      data: {
        namaDinas: 'Diskominfosantik Kabupaten Bekasi',
        deskripsi: 'Dinas Komunikasi, Informatika, Persandian dan Statistik',
        kodeInstansi: 'DISKOMINFO',
        formatNomorSurat: '800.2/{no}/{kode}/{tahun}',
        jabatanKepalaDinas: 'Kepala Dinas Komunikasi, Informatika, Persandian dan Statistik',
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
      isVerified: true,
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
      isVerified: true,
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
        kodeInstansi: 'BAKESBANGPOL',
        formatNomorSurat: '070/{no}/{kode}/{tahun}',
        jabatanKepalaDinas: 'Kepala Badan Kesatuan Bangsa dan Politik',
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
      isVerified: true,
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

  // 6. Create Default SystemConfig (Branding, SEO, Email Theme, Registration)
  const systemConfig = await prisma.systemConfig.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      isRegistrationOpen: true,
      isMaintenanceMode: false,
      announcementIsActive: false,
      maxUploadSizeMb: 5,
      contactEmail: 'diskominfosantik@bekasikab.go.id',
      appName: 'SIMAGANG',
      appSubTitle: 'Kab. Bekasi',
      footerText: 'Pemkab Bekasi Magang Portal © 2026',
      seoTitle: 'SIMAGANG - Portal Magang Pemerintah Kabupaten Bekasi',
      seoDescription: 'Portal resmi pendaftaran dan manajemen program magang/PKL Pemerintah Kabupaten Bekasi.',
      seoKeywords: 'magang, pkl, pemkab bekasi, simagang, mahasiswa, kabupaten bekasi',
      seoIndexingEnabled: true,
      seoAuthor: 'Pemerintah Kabupaten Bekasi',
      smtpSenderName: 'SIMAGANG Pemkab Bekasi',
      mailTheme: 'emerald',
    },
  })
  console.log('SystemConfig ready:', systemConfig.appName)

  // 7. Create Sample FAQs
  const faqCount = await prisma.faq.count()
  if (faqCount === 0) {
    await prisma.faq.createMany({
      data: [
        {
          pertanyaan: 'Bagaimana cara mendaftar magang di SIMAGANG?',
          jawaban: 'Buat akun sebagai Mahasiswa/Siswa, lengkapi biodata dan unggah berkas wajib (CV & Surat Pengantar Kampus/Sekolah) pada menu Profil, lalu pilih lowongan dinas yang tersedia dan klik Lamar.',
          isActive: true,
          urutan: 1,
        },
        {
          pertanyaan: 'Dokumen apa saja yang perlu disiapkan?',
          jawaban: 'Siapkan CV terbaru, Surat Pengantar resmi dari kampus/sekolah, KTP, dan KTM/Kartu Pelajar dalam format PDF atau gambar sesuai batas ukuran maksimal upload.',
          isActive: true,
          urutan: 2,
        },
        {
          pertanyaan: 'Apakah perlu mengurus surat izin Bakesbangpol?',
          jawaban: 'Ya. Setelah lamaran dinyatakan DITERIMA oleh dinas tujuan, peserta dapat mengunduh Surat Penerimaan Dinas dan mengajukan penerbitan Surat Izin Bakesbangpol langsung melalui portal.',
          isActive: true,
          urutan: 3,
        },
        {
          pertanyaan: 'Apakah program magang ini dipungut biaya?',
          jawaban: 'Tidak. Seluruh proses pendaftaran, verifikasi, hingga penerbitan surat izin magang melalui SIMAGANG Pemerintah Kabupaten Bekasi sepenuhnya gratis.',
          isActive: true,
          urutan: 4,
        },
      ],
    })
    console.log('Sample FAQs created (4 items)')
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
