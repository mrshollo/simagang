"use client";

import { useState, useEffect } from "react";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Building2, ShieldCheck, UserCheck, GraduationCap, ArrowLeft, Eye, EyeOff, Lock, Mail, Sparkles, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { resendVerificationEmailAction, requestPasswordResetAction } from "@/app/actions/auth";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  
  // Resend Verification State
  const [isResendModalOpen, setIsResendModalOpen] = useState(false);
  const [resendEmail, setResendEmail] = useState("");
  const [resendLoading, setResendLoading] = useState(false);
  const [resendMessage, setResendMessage] = useState({ type: "", text: "" });

  // Forgot Password State
  const [isForgotModalOpen, setIsForgotModalOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotMessage, setForgotMessage] = useState({ type: "", text: "" });

  const [appLogo, setAppLogo] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("error")) {
      setError(params.get("error") as string);
    }
    if (params.get("verified") === "true") {
      setSuccess("Email berhasil diverifikasi! Silakan login untuk melanjutkan.");
    }

    // Fetch config for logo
    import("@/app/actions/settings").then(mod => {
      mod.getSystemConfig().then(config => {
        if (config?.appLogo) setAppLogo(config.appLogo);
      });
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (res?.error) {
      if (res.error === "CredentialsSignin") {
        setError("Email atau password tidak sesuai.");
      } else {
        setError(res.error);
      }
      setLoading(false);
    } else {
      // Log successful login
      try {
        const { logAuthActivity } = await import("@/app/actions/auth-log");
        await logAuthActivity("LOGIN", window.navigator.userAgent);
      } catch (err) {
        console.error("Failed to log activity", err);
      }
      window.location.href = "/";
    }
  };

  const handleQuickFill = (roleEmail: string) => {
    setEmail(roleEmail);
    setPassword("password123");
    setError("");
    setSuccess("");
  };

  const handleResendSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resendEmail) {
      setResendMessage({ type: "error", text: "Silakan masukkan email Anda." });
      return;
    }
    setResendLoading(true);
    setResendMessage({ type: "", text: "" });
    const res = await resendVerificationEmailAction(resendEmail);
    if (res.error) {
      setResendMessage({ type: "error", text: res.error });
    } else {
      setResendMessage({ type: "success", text: "Email verifikasi berhasil dikirim! Silakan periksa kotak masuk atau spam Anda." });
    }
    setResendLoading(false);
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail || !forgotEmail.trim()) {
      setForgotMessage({ type: "error", text: "Silakan masukkan alamat email Anda." });
      return;
    }
    setForgotLoading(true);
    setForgotMessage({ type: "", text: "" });
    const res = await requestPasswordResetAction(forgotEmail);
    if (res.error) {
      setForgotMessage({ type: "error", text: res.error });
    } else {
      setForgotMessage({
        type: "success",
        text: "Tautan reset kata sandi berhasil dikirim! Silakan periksa kotak masuk atau spam email Anda.",
      });
    }
    setForgotLoading(false);
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-emerald-50/50 dark:bg-background font-sans relative overflow-hidden p-4">
      {/* Decorative Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-400 rounded-full blur-[120px] opacity-20 pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-teal-500 rounded-full blur-[120px] opacity-20 pointer-events-none" />

      {/* Top Controls */}
      <div className="absolute top-6 left-6 right-6 flex items-center justify-between z-20">
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors bg-white/60 dark:bg-muted/50 hover:bg-white dark:hover:bg-muted border border-border/40 px-4 py-2 rounded-full backdrop-blur-md shadow-sm">
          <ArrowLeft className="h-4 w-4" /> Kembali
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
              <div className="h-16 w-16 rounded-2xl bg-emerald-50 flex items-center justify-center mb-4 text-emerald-600 border border-emerald-100">
                <Building2 className="h-8 w-8" />
              </div>
            )}
            <h1 className="text-3xl font-black text-foreground">SIMAGANG</h1>
            <p className="text-muted-foreground text-sm mt-1">Masuk untuk melanjutkan ke sistem.</p>
          </div>

          {/* Quick Demo Pill Selector */}
          <div className="mb-6 p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/50">
            <div className="flex items-center gap-1.5 mb-2.5 px-1 justify-center">
              <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">Jalan Pintas Akun Tes</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button onClick={() => handleQuickFill("superadmin@bekasikab.go.id")} type="button" className="group p-2 rounded-xl bg-white dark:bg-background border border-emerald-100 dark:border-emerald-900 hover:border-emerald-500/50 hover:shadow-sm transition-all flex flex-col items-center gap-1.5 cursor-pointer">
                <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform" />
                <span className="text-[10px] font-medium text-muted-foreground group-hover:text-foreground">Super Admin</span>
              </button>
              <button onClick={() => handleQuickFill("admin.kominfo@bekasikab.go.id")} type="button" className="group p-2 rounded-xl bg-white dark:bg-background border border-emerald-100 dark:border-emerald-900 hover:border-blue-500/50 hover:shadow-sm transition-all flex flex-col items-center gap-1.5 cursor-pointer">
                <UserCheck className="h-4 w-4 text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform" />
                <span className="text-[10px] font-medium text-muted-foreground group-hover:text-foreground">Admin Dinas</span>
              </button>
              <button onClick={() => handleQuickFill("mahasiswa@gmail.com")} type="button" className="group p-2 rounded-xl bg-white dark:bg-background border border-emerald-100 dark:border-emerald-900 hover:border-amber-500/50 hover:shadow-sm transition-all flex flex-col items-center gap-1.5 cursor-pointer">
                <GraduationCap className="h-4 w-4 text-amber-600 dark:text-amber-400 group-hover:scale-110 transition-transform" />
                <span className="text-[10px] font-medium text-muted-foreground group-hover:text-foreground">Peserta</span>
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {success && (
              <div className="flex items-start gap-3 p-3 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400 rounded-xl border border-emerald-200 dark:border-emerald-500/20">
                <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" />
                <p className="text-xs font-medium leading-relaxed">{success}</p>
              </div>
            )}

            {error && (
              <div className="flex flex-col gap-2 p-3 bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400 rounded-xl border border-red-200 dark:border-red-500/20">
                <div className="flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                  <p className="text-xs font-medium leading-relaxed">{error}</p>
                </div>
                {error.includes("belum diverifikasi") && (
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => {
                      setResendEmail(email);
                      setIsResendModalOpen(true);
                    }}
                    className="w-full bg-white dark:bg-background border-red-200 dark:border-red-500/30 hover:bg-red-50 dark:hover:bg-red-500/20 text-red-700 dark:text-red-400 text-xs font-semibold rounded-lg h-8 mt-1"
                  >
                    Kirim Ulang Verifikasi
                  </Button>
                )}
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Email</Label>
              <div className="relative group">
                <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground transition-colors group-focus-within:text-emerald-500" />
                <Input
                  id="email"
                  type="email"
                  placeholder="nama@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 h-11 bg-slate-50 dark:bg-muted/50 border-transparent hover:bg-slate-100 dark:hover:bg-muted focus:bg-white dark:focus:bg-background focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 rounded-xl transition-all"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Kata Sandi</Label>
                <button
                  type="button"
                  onClick={() => {
                    setForgotEmail(email);
                    setForgotMessage({ type: "", text: "" });
                    setIsForgotModalOpen(true);
                  }}
                  className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                >
                  Lupa kata sandi?
                </button>
              </div>
              <div className="relative group">
                <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground transition-colors group-focus-within:text-emerald-500" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 pr-10 h-11 bg-slate-50 dark:bg-muted/50 border-transparent hover:bg-slate-100 dark:hover:bg-muted focus:bg-white dark:focus:bg-background focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 rounded-xl transition-all"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-3.5 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-11 mt-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-md shadow-emerald-600/20 transition-all hover:shadow-lg hover:shadow-emerald-600/30 active:translate-y-0 disabled:opacity-70"
            >
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Masuk ke Sistem"}
            </Button>
          </form>

          <div className="mt-8 pt-6 border-t border-border/50 text-center">
            <p className="text-xs text-muted-foreground">
              Belum punya akun?{" "}
              <Link href="/register" className="font-bold text-emerald-600 dark:text-emerald-400 hover:underline transition-colors">
                Daftar sekarang
              </Link>
            </p>
          </div>
        </div>
      </div>

      {/* Resend Verification Dialog */}
      <Dialog open={isResendModalOpen} onOpenChange={setIsResendModalOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl p-0 overflow-hidden border-0 shadow-2xl">
          <div className="p-6 pt-8 bg-background">
            <DialogHeader className="mb-6 text-left">
              <div className="w-12 h-12 rounded-full bg-blue-500/10 flex items-center justify-center mb-4">
                <Mail className="h-6 w-6 text-blue-500" />
              </div>
              <DialogTitle className="text-2xl font-bold text-foreground">Kirim Ulang Verifikasi</DialogTitle>
              <DialogDescription className="text-sm text-muted-foreground mt-2">
                Masukkan alamat email yang Anda gunakan saat mendaftar. Kami akan mengirimkan tautan verifikasi baru.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleResendSubmit} className="space-y-4">
              {resendMessage.text && (
                <div className={`p-4 rounded-xl text-sm font-medium flex items-start gap-3 ${resendMessage.type === "success" ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400" : "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400"}`}>
                  {resendMessage.type === "success" ? <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" /> : <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />}
                  <p>{resendMessage.text}</p>
                </div>
              )}
              
              <div className="space-y-2">
                <Label htmlFor="resendEmail" className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Alamat Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="resendEmail"
                    type="email"
                    value={resendEmail}
                    onChange={(e) => setResendEmail(e.target.value)}
                    className="pl-10 h-12 bg-muted/50 border-transparent focus:bg-background focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 rounded-xl"
                    placeholder="nama@email.com"
                    required
                  />
                </div>
              </div>
              
              <div className="flex justify-end gap-3 pt-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setIsResendModalOpen(false)}
                  className="rounded-xl h-11 px-6 border-border"
                >
                  Batal
                </Button>
                <Button 
                  type="submit" 
                  disabled={resendLoading}
                  className="rounded-xl h-11 px-6 bg-blue-600 hover:bg-blue-700 text-white font-semibold"
                >
                  {resendLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  Kirim Ulang
                </Button>
              </div>
            </form>
          </div>
        </DialogContent>
      </Dialog>

      {/* Forgot Password Dialog */}
      <Dialog open={isForgotModalOpen} onOpenChange={setIsForgotModalOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl p-0 overflow-hidden border-0 shadow-2xl">
          <div className="p-6 pt-8 bg-background">
            <DialogHeader className="mb-6 text-left">
              <div className="w-12 h-12 rounded-full bg-emerald-500/10 flex items-center justify-center mb-4">
                <Lock className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
              </div>
              <DialogTitle className="text-2xl font-bold text-foreground">Lupa Kata Sandi?</DialogTitle>
              <DialogDescription className="text-sm text-muted-foreground mt-2">
                Masukkan email akun Anda. Kami akan mengirimkan tautan untuk mengatur ulang kata sandi Anda.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleForgotSubmit} className="space-y-4">
              {forgotMessage.text && (
                <div
                  className={`p-4 rounded-xl text-sm font-medium flex items-start gap-3 ${
                    forgotMessage.type === "success"
                      ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
                      : "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400"
                  }`}
                >
                  {forgotMessage.type === "success" ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                  )}
                  <p>{forgotMessage.text}</p>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="forgotEmail" className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                  Alamat Email Akun
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="forgotEmail"
                    type="email"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    className="pl-10 h-12 bg-muted/50 border-transparent focus:bg-background focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 rounded-xl"
                    placeholder="nama@email.com"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsForgotModalOpen(false)}
                  className="rounded-xl h-11 px-6 border-border"
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  disabled={forgotLoading}
                  className="rounded-xl h-11 px-6 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow-md shadow-emerald-600/20"
                >
                  {forgotLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  Kirim Tautan Reset
                </Button>
              </div>
            </form>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
