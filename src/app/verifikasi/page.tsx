"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, Search, QrCode, ArrowRight, Building2, CheckCircle2 } from "lucide-react";
import { PEMKAB_BEKASI_LOGO } from "@/lib/official-logo";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function VerifikasiSearchPage() {
  const [identifier, setIdentifier] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanId = identifier.trim();
    if (!cleanId) return;
    if (/^\d+$/.test(cleanId)) {
      setErrorMsg("Demi keamanan data pribadi (UU PDP), pencarian menggunakan NIK dinonaktifkan. Masukkan ID Registrasi pada kartu atau pindai QR Code.");
      return;
    }
    setErrorMsg("");
    router.push(`/verifikasi/peserta/${encodeURIComponent(cleanId)}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-950/20 via-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 flex flex-col items-center justify-center p-4 sm:p-6 py-12">
      <div className="max-w-md w-full bg-card rounded-3xl border border-emerald-500/30 shadow-2xl overflow-hidden flex flex-col">
        {/* Kop Resmi Verifikasi Pemkab Bekasi */}
        <div className="bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-800 text-white p-5 flex items-center gap-3.5 border-b-2 border-amber-400">
          <img
            src={PEMKAB_BEKASI_LOGO}
            alt="Logo Pemkab Bekasi"
            width={48}
            height={56}
            className="w-12 h-14 object-contain shrink-0 drop-shadow"
          />
          <div className="min-w-0">
            <p className="text-xs font-black uppercase tracking-wider text-emerald-100">
              Pemerintah Kabupaten Bekasi
            </p>
            <p className="text-sm font-extrabold truncate">
              SIMAGANG • Verifikasi Dokumen
            </p>
            <p className="text-[10px] text-emerald-200/90 leading-tight mt-0.5">
              Portal Pengecekan Keaslian Kartu Peserta Magang
            </p>
          </div>
        </div>

        {/* Hero Header */}
        <div className="p-6 space-y-5 text-center">
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-500/20 shadow-inner">
            <ShieldCheck className="w-8 h-8" />
          </div>

          <div>
            <h1 className="text-lg font-black text-foreground">
              Verifikasi Tanda Pengenal Magang
            </h1>
            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
              Masukkan <strong>Nomor Registrasi ID</strong> peserta magang (atau pindai QR Code pada kartu) untuk memeriksa validitas data langsung dari server pusat SIMAGANG.
            </p>
          </div>

          {/* Form Pencarian */}
          <form onSubmit={handleSearch} className="space-y-3 pt-1">
            <div className="relative">
              <input
                type="text"
                aria-label="ID Registrasi peserta magang"
                value={identifier}
                onChange={(e) => {
                  setIdentifier(e.target.value);
                  if (errorMsg) setErrorMsg("");
                }}
                placeholder="Masukkan ID Registrasi (dari kartu peserta)"
                required
                className="w-full h-11 pl-4 pr-10 text-xs rounded-xl bg-background border border-border focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-foreground placeholder:text-muted-foreground shadow-sm"
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                <Search className="w-4 h-4" />
              </div>
            </div>

            {errorMsg && (
              <p className="text-[11px] text-red-600 dark:text-red-400 text-left leading-relaxed px-1 font-medium">
                {errorMsg}
              </p>
            )}

            <Button
              type="submit"
              className="w-full h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs gap-2 shadow-lg shadow-emerald-600/25 cursor-pointer"
            >
              <span>Periksa Keaslian Kartu</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </form>

          {/* Panduan */}
          <div className="p-3.5 bg-muted/40 rounded-2xl border border-border/60 text-left text-[11px] text-muted-foreground space-y-1.5">
            <span className="font-bold text-foreground block">
              💡 Petunjuk Pemindaian:
            </span>
            <p>
              • Untuk kartu fisik atau tampilan digital, Anda dapat langsung memindai <strong>QR Code</strong> menggunakan kamera smartphone Anda.
            </p>
            <p>
              • Sistem akan menampilkan nama resmi, instansi dinas penempatan, status magang aktif, dan foto mahasiswa.
            </p>
          </div>

          <div className="pt-2">
            <Link
              href="/"
              className="inline-block text-xs font-semibold text-emerald-600 hover:text-emerald-700 dark:text-emerald-400"
            >
              ← Kembali ke Beranda Portal SIMAGANG
            </Link>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-muted/40 border-t border-border/60 text-center">
          <p className="text-[10px] text-muted-foreground">
            Pemerintah Kabupaten Bekasi • Sistem Informasi Magang Daerah © 2026
          </p>
        </div>
      </div>
    </div>
  );
}
