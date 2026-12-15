"use client";

import { useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Building2, ArrowLeft, Eye, EyeOff, Lock, Loader2, CheckCircle2, AlertCircle, KeyRound } from "lucide-react";
import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { resetPasswordAction } from "@/app/actions/auth";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";

const MySwal = withReactContent(Swal);

export default function ResetPasswordClient({ appLogo }: { appLogo?: string | null }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token") || "";

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!token) {
      setError("Token tautan reset kata sandi tidak ditemukan.");
      return;
    }

    if (newPassword.length < 6) {
      setError("Kata sandi baru minimal harus 6 karakter.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Konfirmasi kata sandi tidak cocok.");
      return;
    }

    setLoading(true);

    try {
      const res = await resetPasswordAction({
        token,
        newPassword,
        confirmPassword,
      });

      if (res?.error) {
        setError(res.error);
        setLoading(false);
      } else {
        setLoading(false);
        MySwal.fire({
          icon: "success",
          title: "Kata Sandi Berhasil Diperbarui!",
          text: "Kata sandi akun Anda telah berhasil diubah. Silakan login menggunakan kata sandi baru Anda.",
          confirmButtonColor: "#10b981",
          confirmButtonText: "Masuk ke Akun",
        }).then(() => {
          setIsSuccess(true);
          router.push("/login");
        });
      }
    } catch (err) {
      console.error(err);
      setError("Terjadi kesalahan pada sistem. Silakan coba lagi.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-emerald-50/50 dark:bg-background font-sans relative overflow-hidden p-4">
      {/* Decorative Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-400 rounded-full blur-[120px] opacity-20 pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-teal-500 rounded-full blur-[120px] opacity-20 pointer-events-none" />

      {/* Top Controls */}
      <div className="absolute top-6 left-6 right-6 flex items-center justify-between z-20">
        <Link
          href="/login"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors bg-white/60 dark:bg-muted/50 hover:bg-white dark:hover:bg-muted border border-border/40 px-4 py-2 rounded-full backdrop-blur-md shadow-sm"
        >
          <ArrowLeft className="h-4 w-4" /> Kembali ke Login
        </Link>
        <ThemeToggle />
      </div>

      <div className="w-full max-w-md z-10">
        <div className="bg-white dark:bg-card border border-border/50 shadow-2xl rounded-3xl p-8 backdrop-blur-xl">
          {/* Logo */}
          <div className="text-center mb-8 flex flex-col items-center">
            {appLogo ? (
              <img src={appLogo} alt="Logo" className="h-16 w-16 mb-4 drop-shadow-md" />
            ) : (
              <div className="h-16 w-16 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 flex items-center justify-center mb-4 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900">
                <KeyRound className="h-8 w-8" />
              </div>
            )}
            <h1 className="text-2xl font-black text-foreground">Atur Ulang Kata Sandi</h1>
            <p className="text-muted-foreground text-sm mt-1">
              Buat kata sandi baru yang aman untuk akun Anda.
            </p>
          </div>

          {!token ? (
            <div className="space-y-4">
              <div className="flex flex-col gap-2 p-4 bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400 rounded-xl border border-red-200 dark:border-red-500/20 text-center">
                <AlertCircle className="h-8 w-8 mx-auto text-red-500" />
                <h3 className="font-bold text-sm">Tautan Tidak Valid</h3>
                <p className="text-xs">
                  Tautan pengaturan ulang kata sandi tidak memiliki token valid atau sudah kadaluarsa. Silakan lakukan permintaan reset kata sandi kembali.
                </p>
              </div>
              <Link href="/lupa-password">
                <Button className="w-full h-11 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold">
                  Minta Tautan Reset Baru
                </Button>
              </Link>
            </div>
          ) : isSuccess ? (
            <div className="space-y-4 text-center">
              <div className="flex flex-col gap-2 p-4 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400 rounded-xl border border-emerald-200 dark:border-emerald-500/20">
                <CheckCircle2 className="h-8 w-8 mx-auto text-emerald-500" />
                <h3 className="font-bold text-sm">Kata Sandi Berhasil Diperbarui</h3>
                <p className="text-xs">
                  Akun Anda sekarang telah diperbarui dengan kata sandi yang baru.
                </p>
              </div>
              <Link href="/login">
                <Button className="w-full h-11 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold">
                  Masuk Sekarang
                </Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="flex items-start gap-2.5 p-3.5 bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400 rounded-xl border border-red-200 dark:border-red-500/20">
                  <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                  <p className="text-xs font-medium leading-relaxed">{error}</p>
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="newPassword" className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                  Kata Sandi Baru
                </Label>
                <div className="relative group">
                  <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground transition-colors group-focus-within:text-emerald-500" />
                  <Input
                    id="newPassword"
                    type={showNewPassword ? "text" : "password"}
                    placeholder="Minimal 6 karakter"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="pl-10 pr-10 h-11 bg-slate-50 dark:bg-muted/50 border-transparent hover:bg-slate-100 dark:hover:bg-muted focus:bg-white dark:focus:bg-background focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 rounded-xl transition-all"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3.5 top-3.5 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="confirmPassword" className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                  Konfirmasi Kata Sandi Baru
                </Label>
                <div className="relative group">
                  <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground transition-colors group-focus-within:text-emerald-500" />
                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Ulangi kata sandi baru"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="pl-10 pr-10 h-11 bg-slate-50 dark:bg-muted/50 border-transparent hover:bg-slate-100 dark:hover:bg-muted focus:bg-white dark:focus:bg-background focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 rounded-xl transition-all"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3.5 top-3.5 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full h-11 mt-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-md shadow-emerald-600/20 transition-all hover:shadow-lg hover:shadow-emerald-600/30 active:translate-y-0 disabled:opacity-70"
              >
                {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Simpan Kata Sandi Baru"}
              </Button>
            </form>
          )}

          <div className="mt-8 pt-6 border-t border-border/50 text-center">
            <p className="text-xs text-muted-foreground">
              Sudah ingat kata sandi Anda?{" "}
              <Link href="/login" className="font-bold text-emerald-600 dark:text-emerald-400 hover:underline transition-colors">
                Masuk di sini
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
