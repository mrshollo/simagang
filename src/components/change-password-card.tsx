"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { KeyRound, Lock, Eye, EyeOff, Check, X, Loader2 } from "lucide-react";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import { changePasswordAction } from "@/app/actions/profile";

const MySwal = withReactContent(Swal);

interface ChangePasswordCardProps {
  className?: string;
  title?: string;
  description?: string;
}

export function ChangePasswordCard({
  className = "",
  title = "Keamanan & Ganti Kata Sandi",
  description = "Perbarui kata sandi akun Anda secara berkala untuk menjaga keamanan akses portal.",
}: ChangePasswordCardProps) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [loading, setLoading] = useState(false);

  // Validasi real-time
  const isMinLength = newPassword.length >= 8;
  const isMatch = newPassword.length > 0 && newPassword === confirmPassword;
  const isDifferentFromCurrent = currentPassword.length > 0 && newPassword.length > 0 && currentPassword !== newPassword;
  const canSubmit = currentPassword.length > 0 && isMinLength && isMatch && isDifferentFromCurrent;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!currentPassword) {
      MySwal.fire({
        icon: "warning",
        title: "Perhatian",
        text: "Masukkan kata sandi Anda saat ini.",
        confirmButtonColor: "#10b981",
      });
      return;
    }

    if (!isMinLength) {
      MySwal.fire({
        icon: "warning",
        title: "Perhatian",
        text: "Kata sandi baru harus memiliki panjang minimal 8 karakter.",
        confirmButtonColor: "#10b981",
      });
      return;
    }

    if (!isMatch) {
      MySwal.fire({
        icon: "warning",
        title: "Perhatian",
        text: "Konfirmasi kata sandi tidak cocok dengan kata sandi baru.",
        confirmButtonColor: "#10b981",
      });
      return;
    }

    if (!isDifferentFromCurrent) {
      MySwal.fire({
        icon: "warning",
        title: "Perhatian",
        text: "Kata sandi baru tidak boleh sama dengan kata sandi saat ini.",
        confirmButtonColor: "#10b981",
      });
      return;
    }

    setLoading(true);
    try {
      const res = await changePasswordAction({
        currentPassword,
        newPassword,
        confirmPassword,
      });

      if (res.error) {
        MySwal.fire({
          icon: "error",
          title: "Gagal Mengubah Kata Sandi",
          text: res.error,
          confirmButtonColor: "#10b981",
        });
      } else {
        MySwal.fire({
          icon: "success",
          title: "Berhasil!",
          text: "Kata sandi akun Anda telah berhasil diperbarui.",
          confirmButtonColor: "#10b981",
        });
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setShowCurrent(false);
        setShowNew(false);
        setShowConfirm(false);
      }
    } catch {
      MySwal.fire({
        icon: "error",
        title: "Error",
        text: "Terjadi kesalahan saat memproses permintaan Anda.",
        confirmButtonColor: "#10b981",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`bg-card p-6 sm:p-8 rounded-3xl border border-border shadow-sm relative overflow-hidden group ${className}`}>
      {/* Decorative accent */}
      <div className="absolute top-0 left-0 w-1 sm:w-1.5 h-full bg-emerald-500 rounded-l-3xl"></div>

      <div>
        <h3 className="text-sm font-bold text-foreground flex items-center gap-2 mb-1">
          <KeyRound className="w-5 h-5 text-emerald-500" />
          <span>{title}</span>
        </h3>
        <p className="text-xs text-muted-foreground mb-6">
          {description}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Current Password */}
        <div className="space-y-1.5">
          <Label htmlFor="currentPassword" className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Kata Sandi Saat Ini <span className="text-destructive">*</span>
          </Label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-muted-foreground">
              <Lock className="w-4 h-4" />
            </div>
            <Input
              id="currentPassword"
              type={showCurrent ? "text" : "password"}
              placeholder="Masukkan kata sandi Anda saat ini"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
              className="pl-10 pr-11 bg-background border-border focus-visible:ring-emerald-500 rounded-xl text-sm h-11"
            />
            <button
              type="button"
              onClick={() => setShowCurrent(!showCurrent)}
              className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-muted-foreground hover:text-foreground transition-colors"
              tabIndex={-1}
            >
              {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* New Password & Confirm Password Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
          {/* New Password */}
          <div className="space-y-1.5">
            <Label htmlFor="newPassword" className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Kata Sandi Baru <span className="text-destructive">*</span>
            </Label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-muted-foreground">
                <KeyRound className="w-4 h-4" />
              </div>
              <Input
                id="newPassword"
                type={showNew ? "text" : "password"}
                placeholder="Minimal 8 karakter"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                className="pl-10 pr-11 bg-background border-border focus-visible:ring-emerald-500 rounded-xl text-sm h-11"
              />
              <button
                type="button"
                onClick={() => setShowNew(!showNew)}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-muted-foreground hover:text-foreground transition-colors"
                tabIndex={-1}
              >
                {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div className="space-y-1.5">
            <Label htmlFor="confirmPassword" className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Konfirmasi Kata Sandi Baru <span className="text-destructive">*</span>
            </Label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-muted-foreground">
                <KeyRound className="w-4 h-4" />
              </div>
              <Input
                id="confirmPassword"
                type={showConfirm ? "text" : "password"}
                placeholder="Ulangi kata sandi baru"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="pl-10 pr-11 bg-background border-border focus-visible:ring-emerald-500 rounded-xl text-sm h-11"
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-muted-foreground hover:text-foreground transition-colors"
                tabIndex={-1}
              >
                {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        {/* Requirements Indicators */}
        <div className="p-3.5 rounded-2xl bg-muted/40 border border-border/60 space-y-2 text-xs">
          <p className="font-semibold text-muted-foreground text-[11px] uppercase tracking-wider">Ketentuan Keamanan Sandi:</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <div className={`flex items-center gap-2 ${isMinLength ? "text-emerald-600 dark:text-emerald-400 font-semibold" : "text-muted-foreground"}`}>
              <div className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${isMinLength ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400" : "bg-muted text-muted-foreground"}`}>
                {isMinLength ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
              </div>
              <span>Panjang minimal 8 karakter</span>
            </div>

            <div className={`flex items-center gap-2 ${isMatch ? "text-emerald-600 dark:text-emerald-400 font-semibold" : "text-muted-foreground"}`}>
              <div className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${isMatch ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400" : "bg-muted text-muted-foreground"}`}>
                {isMatch ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
              </div>
              <span>Konfirmasi kata sandi cocok</span>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="pt-2 flex justify-end">
          <Button
            type="submit"
            disabled={loading || !canSubmit}
            className="w-full sm:w-auto bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-lg shadow-emerald-500/20 px-6 py-5 rounded-2xl text-xs sm:text-sm font-bold transition-all hover:scale-[1.01] active:scale-95 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Menyimpan Kata Sandi...</span>
              </>
            ) : (
              <>
                <KeyRound className="w-4 h-4" />
                <span>Simpan Kata Sandi Baru</span>
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
