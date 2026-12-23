# 🎓 SIMAGANG (Sistem Informasi Magang) - Pemkab Bekasi

![Next.js](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js)
![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?style=for-the-badge&logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)

**SIMAGANG** adalah portal resmi pendaftaran dan manajemen program magang/Praktik Kerja Lapangan (PKL) terpadu di lingkungan Pemerintah Kabupaten Bekasi. Sistem ini memfasilitasi mahasiswa/siswa, dinas/instansi terkait, dan Badan Kesatuan Bangsa dan Politik (Bakesbangpol) dalam satu platform digital yang efisien dan modern.

---

## ✨ Fitur Utama

- **🏢 Multi-Role Access:** 
  - **Siswa/Mahasiswa:** Cari lowongan, daftar magang, pantau status, dan unduh dokumen perizinan.
  - **Admin Dinas:** Kelola lowongan instansi, proses/verifikasi pelamar, dan atur penomoran surat otomatis.
  - **Admin Kesbangpol:** Verifikasi dan terbitkan surat izin Kesbangpol terpusat.
  - **Super Admin:** Kontrol penuh atas master data instansi, konfigurasi aplikasi, dan manajemen *user*.
- **📄 Auto-Generate Surat (Print Ready!):** 
  - Sistem otomatis mencetak *Surat Penerimaan Magang* dan *Surat Keterangan Magang Bakesbangpol* ke format PDF berukuran presisi **A4 (210mm x 297mm)**.
  - Dilengkapi *live-preview* nomor urut otomatis, stempel digital, dan tanda tangan otomatis berbasis *database*.
- **🔄 Manajemen Status & Riwayat (Log):**
  - **Log Profil:** Melacak riwayat perubahan profil mahasiswa dengan fitur *Revert* untuk mengembalikan data ke versi sebelumnya.
  - **Status Magang Global:** Melacak status mahasiswa secara real-time (Belum Magang, Aktif Magang, Selesai Magang).
- **📊 Manajemen Data & Konfigurasi:** 
  - Admin instansi dapat mengatur Nama Pimpinan, Pangkat/Golongan, NIP, Jabatan, dan Format Nomor Surat secara dinamis melalui halaman *Dashboard Pengaturan*.
  - **Export/Import Data:** Dukungan *batch import* dan *export* data lowongan dan instansi menggunakan format Excel/CSV.
- **🎨 UI/UX Modern & Responsif:** 
  - Dibangun menggunakan **Tailwind CSS** + **shadcn/ui**.
  - Mendukung *Dark Mode* 🌙, *real-time search*, animasi *micro-interactions*, dan desain yang *mobile-friendly*.

---

## 🛠️ Tech Stack

- **Framework:** [Next.js (App Router)](https://nextjs.org/)
- **Database ORM:** [Prisma](https://www.prisma.io/)
- **Database:** PostgreSQL
- **Styling:** [Tailwind CSS](https://tailwindcss.com/)
- **UI Components:** [shadcn/ui](https://ui.shadcn.com/)
- **Icons:** [Lucide React](https://lucide.dev/)
- **Notifications:** [SweetAlert2](https://sweetalert2.github.io/)

---

## 🚀 Cara Menjalankan Project (Getting Started)

Ikuti langkah-langkah di bawah ini untuk menjalankan SIMAGANG di komputer lokal Anda:

### 1. Clone Repository & Install Dependencies
```bash
git clone https://github.com/mrshollo/simagang.git
cd simagang
npm install
```

### 2. Setup Environment Variables
Salin file `.env.example` menjadi `.env`, lalu sesuaikan nilainya (minimal `DATABASE_URL`, `NEXTAUTH_URL`, dan `NEXTAUTH_SECRET`):
```bash
cp .env.example .env
```
Contoh isi `.env`:
```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/simagang?schema=public"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="ganti-dengan-random-string-yang-aman"
UPLOADTHING_TOKEN=""
```
*(Untuk generate `NEXTAUTH_SECRET` secara acak di Linux/macOS bisa jalankan `openssl rand -base64 32`.)*

### 3. Setup Database & Seed Data Awal (Prisma)
Pastikan service PostgreSQL sudah berjalan dan database target sudah dibuat, lalu sinkronkan skema dari `prisma/schema.prisma`:
```bash
npx prisma generate
npx prisma db push
```
Selanjutnya, isi data awal (*Super Admin, Admin Dinas, Admin Kesbangpol, Mahasiswa contoh, lowongan contoh, konfigurasi sistem/SEO default, dan contoh FAQ*) menggunakan `prisma/seed.ts`:
```bash
npx prisma db seed
```

> **Akun Bawaan Hasil Seeding** (password semua akun: `password123`):
> - **Super Admin:** `superadmin@bekasikab.go.id`
> - **Admin Dinas (Diskominfosantik):** `admin.kominfo@bekasikab.go.id`
> - **Admin Kesbangpol:** `admin.kesbangpol@bekasikab.go.id`
> - **Mahasiswa:** `mahasiswa@gmail.com`

*(Alternatif di mode development: endpoint `GET /api/seed` juga tersedia untuk mengisi data contoh saat `NODE_ENV !== "production"`.)*

### 4. Jalankan Development Server
```bash
npm run dev
```
Buka browser dan akses: [http://localhost:3000](http://localhost:3000)

---

## 📁 Struktur Navigasi Penting

- `/app/(dashboard)` - Folder utama yang memuat layout sistem berdasarkan *role* (Super Admin, Admin Dinas, Mahasiswa).
- `/app/dokumen` - *Route* khusus untuk merender dan mencetak dokumen legal (PDF A4) tanpa layout navigasi (Surat Izin, Surat Penerimaan).
- `/app/actions` - Berisi kumpulan *Server Actions* Next.js (Logika backend untuk mutasi data).
- `/prisma/schema.prisma` - Tempat definisi skema tabel database.

---

## 📜 Lisensi & Atribusi

Proyek ini dibangun secara eksklusif untuk **Pemerintah Kabupaten Bekasi**. Segala bentuk kontribusi dan *feedback* dapat diajukan melalui *Pull Request* di repository ini.

## Kontributor
- Wina Rahma Alia (2306004)
- Marshep Ollo (2306053)
