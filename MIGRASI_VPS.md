# Panduan Migrasi SIMAGANG ke VPS Baru

Panduan ini disiapkan untuk memindahkan aplikasi **SIMAGANG** beserta database yang sudah dibersihkan dari data peserta sensitif ke VPS baru.

---

## File Migrasi yang Sudah Disiapkan
Di VPS ini (di dalam folder `migrasi-vps/`, yang otomatis di-ignore Git agar tidak ikut ke GitHub) sudah dibuat 2 file SQL:
1. `migrasi-vps/simagang-clean.sql` — Struktur tabel + data master bersih (`Dinas`, `Lowongan`, `Faq`, `SystemConfig`, dan akun `Admin`), **tanpa** data peserta (`MAHASISWA`), pendaftaran, perizinan, log aktivitas, maupun token.
2. `migrasi-vps/simagang-schema-only.sql` — Hanya struktur tabel kosong (jika di VPS baru ingin mengisi ulang lewat `npx prisma db seed`).

Untuk mereset data peserta atau mengekspor ulang dump kapan saja:
```bash
npx tsx prisma/reset-peserta.ts
bash scripts/export-migrasi.sh
```

---

## Langkah 1: Siapkan Kebutuhan di VPS Baru
Pastikan di VPS baru sudah terpasang:
- **Node.js** (disarankan v20+)
- **PostgreSQL**
- **PM2** (`npm install -g pm2`)
- **Git** & **Nginx** (opsional untuk reverse proxy domain)

Buat database & user PostgreSQL di VPS baru:
```bash
sudo -u postgres psql
```
Di dalam prompt `psql`:
```sql
CREATE USER simagang_user WITH PASSWORD 'GANTI_PASSWORD_DB_KUAT';
CREATE DATABASE simagang OWNER simagang_user;
\q
```

---

## Langkah 2: Clone Project & Salin File Migrasi dari VPS Lama
Di **VPS baru**:
```bash
git clone https://github.com/mrshollo/simagang.git
cd simagang
cp .env.example .env
```

Dari **VPS lama** (kirim file dump SQL ke VPS baru, ganti `user@IP_VPS_BARU` sesuai tujuan):
```bash
scp migrasi-vps/simagang-clean.sql user@IP_VPS_BARU:~/simagang/
```

Edit file `.env` di **VPS baru** (`nano .env`) dan sesuaikan isinya:
- `DATABASE_URL="postgresql://simagang_user:GANTI_PASSWORD_DB_KUAT@localhost:5432/simagang?schema=public"`
- `NEXTAUTH_URL="https://domain-baru-anda.com"`
- `NEXTAUTH_SECRET="..."` (generate baru dengan `openssl rand -base64 32`)
- `UPLOADTHING_TOKEN`, `UPLOADTHING_SECRET`, `UPLOADTHING_APP_ID`
- `PORT=3001` (atau port lain sesuai konfigurasi Nginx/reverse proxy)

---

## Langkah 3: Restore Database di VPS Baru
Di **VPS baru**, jalankan restore dari `simagang-clean.sql`:
```bash
psql "postgresql://simagang_user:GANTI_PASSWORD_DB_KUAT@localhost:5432/simagang" -f ~/simagang/simagang-clean.sql
```
*(Setelah restore selesai, hapus file SQL sementara tersebut dari server jika tidak diperlukan lagi: `rm ~/simagang/simagang-clean.sql`.)*

> **Alternatif tanpa file `.sql` (mulai dari nol dengan data contoh):**
> ```bash
> npx prisma db push
> npx prisma db seed
> ```

---

## Langkah 4: Install, Build, dan Jalankan dengan PM2
Di **VPS baru** (`~/simagang`):
```bash
npm install
npx prisma generate
npm run build
pm2 start "npx next start -p 3001" --name simagang
pm2 save
pm2 startup
```

Verifikasi aplikasi berjalan:
```bash
curl -I http://localhost:3001
```

---

## Checklist Keamanan Pasca-Kebocoran Data
Karena sebelumnya sempat ada indikasi kebocoran data, pastikan lakukan hal berikut di VPS baru:
1. **Ganti password semua akun Admin** (`SUPER_ADMIN`, `ADMIN_DINAS`, `ADMIN_KESBANGPOL`) melalui menu **Profil Saya** atau dashboard Super Admin.
2. **Ganti `NEXTAUTH_SECRET`** di `.env` (jangan gunakan secret lama agar semua session lama otomatis invalid).
3. **Rotasi API key & kredensial pihak ketiga**:
   - Password SMTP email (jika sebelumnya tersimpan di `SystemConfig` -> menu **Super Admin > Settings**).
   - Token/Secret **UploadThing** jika sempat terekspos.
   - Password user database PostgreSQL.
