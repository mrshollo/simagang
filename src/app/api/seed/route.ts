import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function GET() {
  // Blokir sepenuhnya di production
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const hashedPassword = await bcrypt.hash("password123", 10);

    // 1. Upsert Super Admin
    await prisma.user.upsert({
      where: { email: "superadmin@bekasikab.go.id" },
      update: {},
      create: {
        email: "superadmin@bekasikab.go.id",
        password: hashedPassword,
        namaLengkap: "Super Admin BKD",
        role: "SUPER_ADMIN",
      }
    });

    // 2. Create/Upsert Dinas Kominfo
    let dinasKominfo = await prisma.dinas.findFirst({
      where: { namaDinas: "Dinas Komunikasi, Informatika, Persandian dan Statistik" }
    });

    if (!dinasKominfo) {
      dinasKominfo = await prisma.dinas.create({
        data: {
          namaDinas: "Dinas Komunikasi, Informatika, Persandian dan Statistik",
          deskripsi: "Dinas pengelola teknologi informasi, infrastruktur jaringan, dan kehumasan Pemkab Bekasi.",
        }
      });
    }

    // Create Dinas BAPENDA
    let dinasBapenda = await prisma.dinas.findFirst({
      where: { namaDinas: "Badan Pendapatan Daerah (BAPENDA)" }
    });

    if (!dinasBapenda) {
      dinasBapenda = await prisma.dinas.create({
        data: {
          namaDinas: "Badan Pendapatan Daerah (BAPENDA)",
          deskripsi: "Badan pengelola pendapatan daerah dan pelayanan pajak Kabupaten Bekasi.",
        }
      });
    }

    // 3. Upsert Admin Dinas
    await prisma.user.upsert({
      where: { email: "admin.kominfo@bekasikab.go.id" },
      update: { dinasId: dinasKominfo.id },
      create: {
        email: "admin.kominfo@bekasikab.go.id",
        password: hashedPassword,
        namaLengkap: "Admin Kominfo Bekasi",
        role: "ADMIN_DINAS",
        dinasId: dinasKominfo.id
      }
    });

    // 4. Upsert Mahasiswa
    await prisma.user.upsert({
      where: { email: "mahasiswa@gmail.com" },
      update: {},
      create: {
        email: "mahasiswa@gmail.com",
        password: hashedPassword,
        namaLengkap: "Ahmad Mahasiswa",
        role: "MAHASISWA",
      }
    });

    // 5. Create Sample Lowongan Magang
    const existingLowonganCount = await prisma.lowongan.count();
    if (existingLowonganCount === 0) {
      await prisma.lowongan.createMany({
        data: [
          {
            posisi: "Frontend Web Developer (Next.js)",
            kuota: 5,
            deskripsi: "Mengembangkan dan memperbarui portal publik & layanan pemerintah berbasis Next.js dan Tailwind CSS.",
            isOpen: true,
            dinasId: dinasKominfo.id,
          },
          {
            posisi: "Data Analyst & Statistician",
            kuota: 3,
            deskripsi: "Mengolah data statistik daerah dan menyusun visualisasi data capaian pembangunan Kabupaten Bekasi.",
            isOpen: true,
            dinasId: dinasKominfo.id,
          },
          {
            posisi: "Network & Cyber Security Specialist",
            kuota: 2,
            deskripsi: "Membantu pengawasan jaringan Fiber Optic Pemkab Bekasi dan pengujian keamanan aplikasi daerah.",
            isOpen: true,
            dinasId: dinasKominfo.id,
          },
          {
            posisi: "Staf Pelayanan Digital Pajak Daerah",
            kuota: 4,
            deskripsi: "Membantu verifikasi berkas pendaftaran Wajib Pajak dan verifikasi sistem pajak online.",
            isOpen: true,
            dinasId: dinasBapenda.id,
          },
        ]
      });
    }

    return NextResponse.json({ message: "Database seeded successfully with sample Dinas & Lowongan!" });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to seed database" }, { status: 500 });
  }
}
