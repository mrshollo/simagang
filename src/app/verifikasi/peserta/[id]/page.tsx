import prisma from "@/lib/prisma";
import Image from "next/image";
import { headers } from "next/headers";
import {
  ShieldCheck,
  ShieldAlert,
  GraduationCap,
  Building2,
  Calendar,
  Award,
  AlertTriangle,
  Clock,
  FileCheck,
  Search,
} from "lucide-react";
import { PEMKAB_BEKASI_LOGO } from "@/lib/official-logo";
import { checkRateLimit } from "@/lib/rate-limit";
import Link from "next/link";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export const revalidate = 0;

function isValidVerificationId(raw: string): boolean {
  const id = String(raw || "").trim();
  // Reject NIK (10-20 pure digits) and malformed strings
  if (/^\d+$/.test(id)) return false;
  // Prisma cuid / high-entropy token (letters, digits, dash, underscore, min 16 chars)
  return /^[a-zA-Z0-9_-]{16,80}$/.test(id);
}

function maskNikStrict(nik?: string | null): string {
  if (!nik || nik.length < 4) return "-";
  return `************${nik.slice(-4)}`;
}

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Verifikasi Kartu Peserta - SIMAGANG Kab. Bekasi",
    description: "Pemeriksaan keaslian dan status kepesertaan magang resmi di Pemerintah Kabupaten Bekasi.",
    robots: {
      index: false,
      follow: false,
    },
  };
}

export default async function VerifikasiPesertaPage(props: {
  params: Promise<{ id: string }>;
}) {
  const { id: rawId } = await props.params;
  const id = String(rawId || "").trim();

  // Rate limit berdasarkan IP untuk mencegah enumerasi ID / brute-force
  const hdrs = await headers();
  const clientIp = (
    hdrs.get("x-real-ip") ||
    hdrs.get("x-forwarded-for")?.split(",")[0] ||
    "unknown"
  ).trim();
  const rl = checkRateLimit(`verifikasi:${clientIp}`, 15, 60_000);

  const now = new Date();
  const tanggalVerifikasi = now.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const jamVerifikasi = now.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  if (!rl.allowed) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-amber-950/20 via-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 flex flex-col items-center justify-center p-4 sm:p-6 py-12">
        <div className="max-w-md w-full bg-card rounded-3xl border border-amber-500/40 shadow-2xl overflow-hidden flex flex-col">
          <div className="bg-gradient-to-r from-amber-700 via-amber-600 to-amber-800 text-white p-5 flex items-center gap-3.5 border-b-2 border-amber-300">
            <img
              src={PEMKAB_BEKASI_LOGO}
              alt="Logo Pemkab Bekasi"
              className="w-12 h-14 object-contain shrink-0 drop-shadow"
            />
            <div className="min-w-0">
              <h2 className="text-xs font-black uppercase tracking-wider text-amber-100">
                Pemerintah Kabupaten Bekasi
              </h2>
              <h3 className="text-sm font-extrabold truncate">
                SIMAGANG • Verifikasi Dokumen
              </h3>
              <p className="text-[10px] text-amber-100/90 leading-tight mt-0.5">
                Proteksi Keamanan Sistem
              </p>
            </div>
          </div>

          <div className="p-6 space-y-4 text-center">
            <div className="w-12 h-12 rounded-full bg-amber-500/15 text-amber-600 flex items-center justify-center mx-auto">
              <Clock className="w-6 h-6" />
            </div>
            <h1 className="text-base font-black text-foreground">
              Terlalu Banyak Percobaan Verifikasi
            </h1>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Demi mencegah penyalahgunaan dan melindungi data pribadi peserta (UU PDP), silakan tunggu{" "}
              <strong>{rl.retryAfterSec} detik</strong> sebelum melakukan verifikasi kembali.
            </p>
            <div className="pt-2">
              <Link
                href="/verifikasi"
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 text-xs font-bold"
              >
                Kembali ke Halaman Verifikasi
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Tolak pencarian menggunakan NIK / format ID tidak valid (HANYA boleh ID registrasi resmi / QR Code)
  const isNikOrInvalid = !isValidVerificationId(id);

  // Cari mahasiswa HANYA berdasarkan ID internal (TIDAK lagi berdasarkan NIK), dengan minimisasi field
  const student = isNikOrInvalid
    ? null
    : await prisma.user.findUnique({
        where: { id },
        select: {
          id: true,
          role: true,
          namaLengkap: true,
          nik: true,
          fotoProfile: true,
          asalKampus: true,
          jurusan: true,
          jenjangPendidikan: true,
          statusMagang: true,
          dinas: {
            select: { namaDinas: true },
          },
          pendaftaran: {
            where: {
              status: { in: ["DITERIMA", "SELESAI", "REVIEW", "PENDING"] },
            },
            select: {
              status: true,
              tanggalMulai: true,
              tanggalSelesai: true,
              lowongan: {
                select: {
                  posisi: true,
                  dinas: {
                    select: { namaDinas: true },
                  },
                },
              },
            },
            orderBy: { createdAt: "desc" },
          },
        },
      });

  // KONDISI 1: DATA TIDAK ADA / BUKAN MAHASISWA / PENCARIAN PAKAI NIK
  if (!student || student.role !== "MAHASISWA") {
    return (
      <div className="min-h-screen bg-gradient-to-b from-rose-950/20 via-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 flex flex-col items-center justify-center p-4 sm:p-6 py-12">
        <div className="max-w-md w-full bg-card rounded-3xl border border-rose-500/40 shadow-2xl overflow-hidden flex flex-col animate-in fade-in duration-300">
          {/* Header Kop Resmi Pemkab Bekasi */}
          <div className="bg-gradient-to-r from-red-800 via-rose-700 to-red-900 text-white p-5 flex items-center gap-3.5 border-b-2 border-amber-400">
            <img
              src={PEMKAB_BEKASI_LOGO}
              alt="Logo Pemkab Bekasi"
              className="w-12 h-14 object-contain shrink-0 drop-shadow"
            />
            <div className="min-w-0">
              <h2 className="text-xs font-black uppercase tracking-wider text-rose-100">
                Pemerintah Kabupaten Bekasi
              </h2>
              <h3 className="text-sm font-extrabold truncate">
                SIMAGANG • Verifikasi Dokumen
              </h3>
              <p className="text-[10px] text-rose-200/90 leading-tight mt-0.5">
                Sistem Informasi Magang Daerah Resmi
              </p>
            </div>
          </div>

          {/* Banner Peringatan Merah */}
          <div className="bg-red-500/15 border-b border-red-500/30 px-5 py-4 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-full bg-red-600 text-white flex items-center justify-center shrink-0 shadow-lg shadow-red-600/30">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-extrabold text-red-700 dark:text-red-400 uppercase tracking-wider block">
                { /^\d+$/.test(id) ? "Pencarian NIK Dinonaktifkan" : "ID Tidak Valid / Data Tidak Ditemukan" }
              </span>
              <span className="text-[11px] text-muted-foreground">
                { /^\d+$/.test(id)
                  ? "Demi perlindungan data pribadi (UU PDP), gunakan QR Code atau ID Registrasi."
                  : "Kartu Tanda Peserta ini tidak terdaftar dalam basis data resmi" }
              </span>
            </div>
          </div>

          {/* Isi Pesan Peringatan */}
          <div className="p-6 space-y-5 text-center">
            <div className="p-4 bg-muted/40 rounded-2xl border border-border/60 text-xs text-left space-y-2">
              <div className="flex justify-between items-center text-[11px] border-b border-border/40 pb-2">
                <span className="text-muted-foreground">Waktu Pemeriksaan:</span>
                <span className="font-semibold text-foreground">{tanggalVerifikasi}, {jamVerifikasi} WIB</span>
              </div>
              <div className="flex justify-between items-center text-[11px]">
                <span className="text-muted-foreground">Status Verifikasi:</span>
                <span className="font-bold text-red-600 dark:text-red-400">
                  { /^\d+$/.test(id) ? "DITOLAK (PRIVASI)" : "TIDAK TERDAFTAR" }
                </span>
              </div>
            </div>

            <div className="p-3.5 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-xl text-left space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-red-800 dark:text-red-300">
                <AlertTriangle className="w-4 h-4 shrink-0 text-red-600" /> Peringatan Keamanan
              </div>
              <p className="text-[11px] text-red-700/90 dark:text-red-400/90 leading-relaxed">
                { /^\d+$/.test(id)
                  ? "Verifikasi publik tidak menerima NIK untuk mencegah penebakan atau pengumpulan data pribadi. Silakan pindai QR Code pada kartu resmi peserta atau masukkan ID Registrasi."
                  : "ID registrasi ini tidak tercatat dalam pangkalan data SIMAGANG Pemkab Bekasi. Harap waspada terhadap indikasi pemalsuan tanda pengenal magang atau penyalahgunaan dokumen." }
              </p>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-center gap-2">
              <Link
                href="/verifikasi"
                className="w-full flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-border bg-background hover:bg-muted text-xs font-bold text-foreground transition-colors"
              >
                <Search className="w-3.5 h-3.5" /> Cari ID Lain
              </Link>
              <Link
                href="/"
                className="w-full flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 text-xs font-bold transition-all shadow-md"
              >
                Kembali ke Beranda
              </Link>
            </div>
          </div>

          <div className="p-4 bg-muted/40 border-t border-border/60 text-center">
            <p className="text-[10px] text-muted-foreground">
              Pemerintah Kabupaten Bekasi • Portal SIMAGANG Resmi
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Tentukan status keikutsertaan
  const acceptedRegistration = student.pendaftaran.find((p) => p.status === "DITERIMA") || null;
  const completedRegistration = student.pendaftaran.find((p) => p.status === "SELESAI") || null;
  const activeRegistration =
    acceptedRegistration ||
    (student.statusMagang === "SELESAI_MAGANG" ? completedRegistration : student.pendaftaran[0]) ||
    null;

  const dinasName =
    activeRegistration?.lowongan?.dinas?.namaDinas ||
    student.dinas?.namaDinas ||
    "Pemerintah Kabupaten Bekasi";
  const posisi = activeRegistration?.lowongan?.posisi || "Peserta Magang";

  const isAktif =
    student.statusMagang === "AKTIF_MAGANG" ||
    (!!acceptedRegistration && student.statusMagang !== "SELESAI_MAGANG");
  const isSelesai =
    student.statusMagang === "SELESAI_MAGANG" || (!!completedRegistration && !isAktif);

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-950/20 via-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 flex flex-col items-center justify-center p-4 sm:p-6 py-10">
      <div className="max-w-md w-full bg-card rounded-3xl border border-emerald-500/30 shadow-2xl overflow-hidden flex flex-col animate-in fade-in duration-300">
        {/* Kop Resmi Verifikasi Pemkab Bekasi */}
        <div className="bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-800 text-white p-5 flex items-center gap-3.5 border-b-2 border-amber-400">
          <img
            src={PEMKAB_BEKASI_LOGO}
            alt="Logo Pemkab Bekasi"
            className="w-12 h-14 object-contain shrink-0 drop-shadow"
          />
          <div className="min-w-0">
            <h2 className="text-xs font-black uppercase tracking-wider text-emerald-100">
              Pemerintah Kabupaten Bekasi
            </h2>
            <h3 className="text-sm font-extrabold truncate">
              SIMAGANG • Verifikasi Dokumen
            </h3>
            <p className="text-[10px] text-emerald-200/90 leading-tight mt-0.5">
              Pangkalan Data Resmi Peserta Magang Kedinasan
            </p>
          </div>
        </div>

        {/* Status Verifikasi Banner */}
        {isAktif ? (
          <div className="bg-emerald-500/15 border-b border-emerald-500/25 px-5 py-4 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-lg shadow-emerald-600/30">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-extrabold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider block">
                  Identitas Terverifikasi Sah
                </span>
                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-black bg-emerald-600 text-white uppercase tracking-wider animate-pulse">
                  Aktif
                </span>
              </div>
              <span className="text-[11px] text-muted-foreground block mt-0.5">
                Kartu Tanda Peserta Magang Resmi & Masih Berlaku
              </span>
            </div>
          </div>
        ) : isSelesai ? (
          <div className="bg-blue-500/15 border-b border-blue-500/25 px-5 py-4 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-lg shadow-blue-600/30">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-extrabold text-blue-700 dark:text-blue-400 uppercase tracking-wider block">
                  Terverifikasi Sah • Alumni Magang
                </span>
              </div>
              <span className="text-[11px] text-muted-foreground block mt-0.5">
                Peserta telah menyelesaikan program magang secara resmi
              </span>
            </div>
          </div>
        ) : (
          <div className="bg-amber-500/15 border-b border-amber-500/25 px-5 py-4 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-full bg-amber-600 text-white flex items-center justify-center shrink-0 shadow-lg shadow-amber-600/30">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-extrabold text-amber-800 dark:text-amber-400 uppercase tracking-wider block">
                Terdaftar • Belum Penugasan Aktif
              </span>
              <span className="text-[11px] text-muted-foreground block mt-0.5">
                Akun terdaftar, namun belum ada penetapan dinas aktif
              </span>
            </div>
          </div>
        )}

        {/* Profil Mahasiswa & Data Lengkap */}
        <div className="p-6 space-y-5">
          {/* Header Foto & Nama */}
          <div className="flex items-center gap-4">
            <div className="relative w-20 h-24 rounded-2xl overflow-hidden bg-muted border-2 border-emerald-500/50 shrink-0 shadow-md">
              {student.fotoProfile ? (
                <Image
                  src={student.fotoProfile}
                  alt={student.namaLengkap}
                  fill
                  className="object-cover object-top"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-tr from-emerald-600 to-teal-600 text-white font-black text-2xl">
                  {student.namaLengkap.slice(0, 2).toUpperCase()}
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 text-[10px] font-black uppercase tracking-wider">
                  Peserta Magang
                </span>
                <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-border text-[10px] font-mono font-bold">
                  {student.jenjangPendidikan || "S1"}
                </span>
              </div>
              <h1 className="text-lg font-black text-foreground truncate mt-1">
                {student.namaLengkap}
              </h1>
              <p className="text-xs text-muted-foreground font-mono mt-0.5">
                NIK: {maskNikStrict(student.nik)}
              </p>
            </div>
          </div>

          {/* Kotak Informasi Detail */}
          <div className="space-y-3 bg-muted/40 p-4 rounded-2xl border border-border/60 text-xs">
            <div className="flex items-start gap-2.5">
              <Building2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div className="min-w-0 flex-1">
                <span className="text-[10px] uppercase font-bold text-muted-foreground block">
                  Instansi Penempatan Magang
                </span>
                <span className="font-extrabold text-foreground block text-[13px] leading-snug">
                  {dinasName}
                </span>
                <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold block mt-0.5">
                  Divisi / Posisi: {posisi}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-2.5 pt-2.5 border-t border-border/50">
              <GraduationCap className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div className="min-w-0 flex-1">
                <span className="text-[10px] uppercase font-bold text-muted-foreground block">
                  Institusi Pendidikan
                </span>
                <span className="font-bold text-foreground block text-[12px]">
                  {student.asalKampus || "-"}
                </span>
                {student.jurusan && (
                  <span className="text-[11px] text-muted-foreground block mt-0.5">
                    Jurusan: {student.jurusan}
                  </span>
                )}
              </div>
            </div>

            {activeRegistration?.tanggalMulai && activeRegistration?.tanggalSelesai && (
              <div className="flex items-start gap-2.5 pt-2.5 border-t border-border/50">
                <Calendar className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] uppercase font-bold text-muted-foreground block">
                    Periode Penugasan Magang
                  </span>
                  <span className="font-bold text-foreground block text-[12px]">
                    {new Date(activeRegistration.tanggalMulai).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}{" "}
                    s/d{" "}
                    {new Date(activeRegistration.tanggalSelesai).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Kotak Bukti Keaslian & Timestamp Verifikasi */}
          <div className="p-3.5 bg-emerald-500/5 dark:bg-emerald-950/20 rounded-2xl border border-emerald-500/20 text-[11px] space-y-2">
            <div className="flex items-center justify-between border-b border-emerald-500/10 pb-2">
              <span className="text-muted-foreground flex items-center gap-1.5 font-medium">
                <Clock className="w-3.5 h-3.5 text-emerald-600" /> Waktu Pemindaian:
              </span>
              <span className="font-bold text-foreground">
                {tanggalVerifikasi}, {jamVerifikasi} WIB
              </span>
            </div>

            <div className="flex items-center justify-between border-b border-emerald-500/10 pb-2">
              <span className="text-muted-foreground flex items-center gap-1.5 font-medium">
                <FileCheck className="w-3.5 h-3.5 text-emerald-600" /> ID Registrasi Sistem:
              </span>
              <span className="font-mono font-bold text-foreground text-[10px]">
                {student.id}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-muted-foreground flex items-center gap-1.5 font-medium">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Validitas Dokumen:
              </span>
              <span className="font-extrabold text-emerald-700 dark:text-emerald-400">
                100% ASLI & TERDATA RESMI
              </span>
            </div>
          </div>

          <p className="text-[10.5px] text-muted-foreground text-center leading-relaxed px-2">
            Data ini diverifikasi secara langsung dari basis data portal <strong>SIMAGANG</strong> Pemerintah Kabupaten Bekasi. Hasil pemindaian ini sah sebagai tanda pengenal resmi peserta magang kedinasan.
          </p>

          <div className="pt-1 flex flex-col sm:flex-row items-center gap-2">
            <Link
              href="/verifikasi"
              className="w-full flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-border bg-background hover:bg-muted text-xs font-bold text-foreground transition-colors"
            >
              <Search className="w-3.5 h-3.5 text-muted-foreground" /> Verifikasi ID Lain
            </Link>
            <Link
              href="/"
              className="w-full flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-md shadow-emerald-600/20"
            >
              Buka Portal SIMAGANG
            </Link>
          </div>
        </div>

        <div className="p-4 bg-muted/40 border-t border-border/60 text-center">
          <p className="text-[10px] text-muted-foreground">
            Pemerintah Kabupaten Bekasi • Portal Resmi SIMAGANG © 2026
          </p>
        </div>
      </div>
    </div>
  );
}
