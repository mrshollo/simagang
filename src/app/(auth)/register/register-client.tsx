"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Building2, ArrowLeft, Eye, EyeOff, Lock, Mail, User, Loader2, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { registerMahasiswa } from "@/app/actions/auth";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";

const MySwal = withReactContent(Swal);

export default function RegisterClient({ isRegistrationOpen, appLogo }: { isRegistrationOpen: boolean, appLogo?: string | null }) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const password = formData.get("password") as string;
    const confirmPassword = formData.get("confirmPassword") as string;

    if (password.length < 6) {
      setError("Password minimal 6 karakter.");
      setLoading(false);
      return;
    }

    if (password !== confirmPassword) {
      setError("Password dan konfirmasi tidak cocok.");
      setLoading(false);
      return;
    }

    const result = await registerMahasiswa(formData);

    if (result.error) {
      setError(result.error);
    } else if (result.success) {
      MySwal.fire({
        icon: "success",
        title: "Pendaftaran Berhasil!",
        text: "Akun Anda sudah aktif dan langsung terverifikasi. Silakan login untuk melanjutkan.",
        confirmButtonColor: "#10b981",
        confirmButtonText: "Ke Halaman Login",
      }).then(() => {
        window.location.href = "/login";
      });
    }

    setLoading(false);
  };

  if (!isRegistrationOpen) {
    return (
      <div className="min-h-screen bg-background flex flex-col justify-center items-center p-4">
        <div className="max-w-md w-full bg-card p-8 rounded-3xl border border-border shadow-2xl text-center flex flex-col items-center">
          <ShieldAlert className="h-16 w-16 text-amber-500 mb-6" />
          <h2 className="text-2xl font-bold text-foreground mb-3">Pendaftaran Ditutup</h2>
          <p className="text-muted-foreground text-sm mb-8">
            Mohon maaf, pendaftaran akun baru saat ini sedang dinonaktifkan oleh administrator.
          </p>
          <Link href="/">
            <Button className="rounded-xl h-11 px-8 font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-500/20">
              Kembali ke Beranda
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-teal-50/50 dark:bg-background font-sans relative overflow-hidden p-4">
      {/* Decorative Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-teal-400 rounded-full blur-[120px] opacity-20 pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500 rounded-full blur-[120px] opacity-20 pointer-events-none" />

      {/* Top Controls */}
      <div className="absolute top-6 left-6 right-6 flex items-center justify-between z-20">
        <Link href="/login" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors bg-white/60 dark:bg-muted/50 hover:bg-white dark:hover:bg-muted border border-border/40 px-4 py-2 rounded-full backdrop-blur-md shadow-sm">
          <ArrowLeft className="h-4 w-4" /> Masuk
        </Link>
        <ThemeToggle />
      </div>

      <div className="w-full max-w-[440px] z-10 pt-16 pb-8">
        <div className="bg-white dark:bg-card border border-border/50 shadow-2xl rounded-3xl p-8 backdrop-blur-xl">
          {/* Logo */}
          <div className="text-center mb-8 flex flex-col items-center">
            {appLogo ? (
              <img src={appLogo} alt="Logo SIMAGANG" width={64} height={64} className="h-16 w-16 mb-4 drop-shadow-md object-contain" />
            ) : (
              <div className="h-16 w-16 rounded-2xl bg-teal-50 flex items-center justify-center mb-4 text-teal-600 border border-teal-100">
                <Building2 className="h-8 w-8" />
              </div>
            )}
            <h1 className="text-3xl font-black text-foreground">SIMAGANG</h1>
            <p className="text-muted-foreground text-sm mt-1">Buat akun untuk mendaftar program magang.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="flex flex-col gap-2 p-3 bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400 rounded-xl border border-red-200 dark:border-red-500/20">
                <div className="flex items-start gap-2">
                  <ShieldAlert className="h-4 w-4 mt-0.5 shrink-0" />
                  <p className="text-xs font-medium leading-relaxed">{error}</p>
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="namaLengkap" className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Nama Lengkap</Label>
              <div className="relative group">
                <User className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground transition-colors group-focus-within:text-teal-500" />
                <Input
                  id="namaLengkap"
                  name="namaLengkap"
                  placeholder="Nama lengkap sesuai identitas"
                  className="pl-10 h-11 bg-slate-50 dark:bg-muted/50 border-transparent hover:bg-slate-100 dark:hover:bg-muted focus:bg-white dark:focus:bg-background focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10 rounded-xl transition-all"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Alamat Email Aktif</Label>
              <div className="relative group">
                <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground transition-colors group-focus-within:text-teal-500" />
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="nama@email.com"
                  className="pl-10 h-11 bg-slate-50 dark:bg-muted/50 border-transparent hover:bg-slate-100 dark:hover:bg-muted focus:bg-white dark:focus:bg-background focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10 rounded-xl transition-all"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="noTelp" className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Nomor WhatsApp</Label>
              <div className="relative group">
                <span className="absolute left-3.5 top-3 text-muted-foreground font-semibold text-sm transition-colors group-focus-within:text-teal-500">+62</span>
                <Input
                  id="noTelp"
                  name="noTelp"
                  type="tel"
                  placeholder="81234567890"
                  className="pl-12 h-11 bg-slate-50 dark:bg-muted/50 border-transparent hover:bg-slate-100 dark:hover:bg-muted focus:bg-white dark:focus:bg-background focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10 rounded-xl transition-all"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Kata Sandi</Label>
              <div className="relative group">
                <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground transition-colors group-focus-within:text-teal-500" />
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Minimal 6 karakter"
                  className="pl-10 pr-10 h-11 bg-slate-50 dark:bg-muted/50 border-transparent hover:bg-slate-100 dark:hover:bg-muted focus:bg-white dark:focus:bg-background focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10 rounded-xl transition-all"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                  className="absolute right-3.5 top-3.5 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="confirmPassword" className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Konfirmasi Kata Sandi</Label>
              <div className="relative group">
                <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground transition-colors group-focus-within:text-teal-500" />
                <Input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Ketik ulang kata sandi"
                  className="pl-10 pr-10 h-11 bg-slate-50 dark:bg-muted/50 border-transparent hover:bg-slate-100 dark:hover:bg-muted focus:bg-white dark:focus:bg-background focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10 rounded-xl transition-all"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  aria-label={showConfirmPassword ? "Sembunyikan konfirmasi kata sandi" : "Tampilkan konfirmasi kata sandi"}
                  className="absolute right-3.5 top-3.5 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-11 mt-6 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-bold shadow-md shadow-teal-600/20 transition-all hover:shadow-lg hover:shadow-teal-600/30 active:translate-y-0 disabled:opacity-70"
            >
              {loading ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : null}
              {loading ? "Memproses..." : "Daftar Sekarang"}
            </Button>
          </form>

          <div className="mt-8 pt-6 border-t border-border/50 text-center">
            <p className="text-xs text-muted-foreground">
              Sudah punya akun?{" "}
              <Link href="/login" className="font-bold text-teal-600 dark:text-teal-400 hover:underline transition-colors">
                Masuk di sini
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
