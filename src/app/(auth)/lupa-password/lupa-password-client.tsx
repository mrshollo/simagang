"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  ArrowLeft, 
  Mail, 
  Lock, 
  Loader2, 
  CheckCircle2, 
  AlertCircle, 
  KeyRound, 
  Send,
  RotateCcw,
  Sparkles
} from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { requestPasswordResetAction } from "@/app/actions/auth";

export default function LupaPasswordClient({ appLogo }: { appLogo?: string | null }) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setError("Silakan masukkan alamat email akun Anda.");
      return;
    }

    setLoading(true);
    try {
      const res = await requestPasswordResetAction(cleanEmail);
      if (res?.error) {
        setError(res.error);
      } else {
        setIsSuccess(true);
      }
    } catch {
      setError("Terjadi kesalahan jaringan saat memproses permintaan.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setIsSuccess(false);
    setError("");
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-emerald-50/50 dark:bg-background font-sans relative overflow-hidden p-4 sm:p-6">
      {/* Decorative Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[45%] h-[45%] bg-emerald-400 rounded-full blur-[130px] opacity-20 pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[45%] h-[45%] bg-teal-500 rounded-full blur-[130px] opacity-20 pointer-events-none" />

      {/* Top Controls */}
      <div className="absolute top-4 sm:top-6 left-4 sm:left-6 right-4 sm:right-6 flex items-center justify-between z-20">
        <Link
          href="/login"
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-muted-foreground hover:text-foreground transition-all bg-white/70 dark:bg-muted/60 hover:bg-white dark:hover:bg-muted border border-border/50 px-3.5 sm:px-4 py-2 rounded-full backdrop-blur-md shadow-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Login</span>
        </Link>
        <ThemeToggle />
      </div>

      {/* Main Card */}
      <div className="w-full max-w-md z-10 pt-14 sm:pt-0">
        <div className="bg-white dark:bg-card border border-border/70 shadow-2xl shadow-emerald-500/10 rounded-3xl p-6 sm:p-8 backdrop-blur-xl relative overflow-hidden">
          {/* Top Emerald Gradient Accent Bar */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500"></div>

          {/* Logo & Header */}
          <div className="text-center mb-6 flex flex-col items-center">
            {appLogo ? (
              <div className="h-16 w-16 mb-4 flex items-center justify-center">
                <img src={appLogo} alt="Logo" className="max-h-full max-w-full object-contain drop-shadow-md" />
              </div>
            ) : (
              <div className="h-14 w-14 rounded-2xl bg-emerald-500/10 dark:bg-emerald-500/20 flex items-center justify-center mb-4 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 shadow-inner">
                <KeyRound className="h-7 w-7" />
              </div>
            )}
            <h1 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">
              Lupa Kata Sandi?
            </h1>
            <p className="text-muted-foreground text-xs sm:text-sm mt-1.5 max-w-xs leading-relaxed">
              Masukkan alamat email akun SIMAGANG Anda. Kami akan mengirimkan tautan untuk mengatur ulang kata sandi.
            </p>
          </div>

          {isSuccess ? (
            /* Success State */
            <div className="space-y-5 animate-in fade-in zoom-in-95 duration-300">
              <div className="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 text-center space-y-2">
                <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-2">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <h3 className="font-bold text-sm text-foreground">Tautan Berhasil Dikirim!</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Kami telah mengirimkan tautan reset kata sandi ke:
                </p>
                <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 break-all bg-background/80 py-1 px-3 rounded-lg border border-emerald-500/20 inline-block">
                  {email}
                </p>
                <p className="text-[11px] text-muted-foreground/80 pt-1">
                  Silakan periksa kotak masuk (inbox) atau folder spam email Anda dalam beberapa menit ke depan.
                </p>
              </div>

              <div className="space-y-2.5 pt-1">
                <Link href="/login" className="block w-full">
                  <Button className="w-full h-11 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-lg shadow-emerald-600/20 text-xs sm:text-sm">
                    Kembali ke Halaman Login
                  </Button>
                </Link>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleReset}
                  className="w-full h-10 border-border text-xs font-semibold rounded-xl text-muted-foreground hover:text-foreground"
                >
                  <RotateCcw className="w-3.5 h-3.5 mr-1.5" /> Kirim ke Email Lain
                </Button>
              </div>
            </div>
          ) : (
            /* Form State */
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="flex items-start gap-2.5 p-3.5 bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400 rounded-2xl border border-red-200 dark:border-red-500/20 text-xs font-medium animate-in fade-in duration-200">
                  <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                  <p className="leading-relaxed">{error}</p>
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                  Alamat Email Akun <span className="text-destructive">*</span>
                </Label>
                <div className="relative group">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground transition-colors group-focus-within:text-emerald-500" />
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    required
                    autoFocus
                    className="pl-10 h-11 bg-slate-50 dark:bg-muted/50 border-transparent hover:bg-slate-100 dark:hover:bg-muted focus:bg-white dark:focus:bg-background focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 rounded-xl text-sm transition-all"
                  />
                </div>
                <p className="text-[11px] text-muted-foreground/70">
                  Gunakan alamat email yang Anda gunakan saat mendaftar di SIMAGANG.
                </p>
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full h-11 bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 hover:from-emerald-700 hover:to-cyan-700 text-white font-bold rounded-xl shadow-lg shadow-emerald-600/20 transition-all hover:scale-[1.01] active:scale-95 text-xs sm:text-sm flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Mengirim Tautan...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      <span>Kirim Tautan Reset</span>
                    </>
                  )}
                </Button>
              </div>
            </form>
          )}

          {/* Footer Back Link */}
          <div className="mt-6 pt-5 border-t border-border/60 text-center space-y-2">
            <p className="text-xs text-muted-foreground">
              Ingat kata sandi Anda?{" "}
              <Link href="/login" className="font-bold text-emerald-600 dark:text-emerald-400 hover:underline">
                Masuk di sini
              </Link>
            </p>
            <p className="text-xs text-muted-foreground">
              Belum punya akun?{" "}
              <Link href="/register" className="font-bold text-emerald-600 dark:text-emerald-400 hover:underline">
                Daftar sekarang
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
