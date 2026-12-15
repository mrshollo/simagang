"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { 
  UserCircle, 
  Building2, 
  Mail, 
  Phone, 
  Camera, 
  Save, 
  ShieldCheck, 
  Lock, 
  History, 
  Globe, 
  Clock, 
  ChevronRight,
  Loader2,
  CheckCircle2
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { UploadButton } from "@/utils/uploadthing";
import { ChangePasswordCard } from "@/components/change-password-card";
import { updateAdminProfile } from "@/app/actions/profile";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";

const MySwal = withReactContent(Swal);

interface AdminProfileClientProps {
  user: any;
  recentLogins: any[];
}

export default function AdminProfileClient({ user, recentLogins }: AdminProfileClientProps) {
  const router = useRouter();
  const { update } = useSession();

  const [namaLengkap, setNamaLengkap] = useState(user.namaLengkap || "");
  const [noTelp, setNoTelp] = useState(user.noTelp || "");
  const [fotoProfileUrl, setFotoProfileUrl] = useState<string>(user.fotoProfile || "");
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const isKesbangpol = user.role === "ADMIN_KESBANGPOL";
  const roleName = isKesbangpol ? "Admin Kesbangpol" : "Admin Dinas";
  const roleBadgeColor = isKesbangpol 
    ? "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/30" 
    : "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30";

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!namaLengkap.trim()) {
      MySwal.fire({
        icon: "warning",
        title: "Perhatian",
        text: "Nama lengkap tidak boleh kosong.",
        confirmButtonColor: "#10b981",
      });
      return;
    }

    setIsSavingProfile(true);
    try {
      const res = await updateAdminProfile({
        namaLengkap: namaLengkap.trim(),
        noTelp: noTelp.trim(),
        fotoProfile: fotoProfileUrl || undefined,
      });

      if (res.error) {
        MySwal.fire({
          icon: "error",
          title: "Gagal Menyimpan",
          text: res.error,
          confirmButtonColor: "#10b981",
        });
      } else {
        MySwal.fire({
          icon: "success",
          title: "Berhasil!",
          text: "Informasi profil administrator telah diperbarui.",
          confirmButtonColor: "#10b981",
        });
        await update();
        router.refresh();
      }
    } catch {
      MySwal.fire({
        icon: "error",
        title: "Error",
        text: "Terjadi kesalahan saat menyimpan data profil.",
        confirmButtonColor: "#10b981",
      });
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handlePhotoUploadSuccess = async (url: string) => {
    setFotoProfileUrl(url);
    try {
      const res = await updateAdminProfile({
        namaLengkap: namaLengkap.trim(),
        fotoProfile: url,
      });
      if (!res.error) {
        await update();
        router.refresh();
        MySwal.fire({
          icon: "success",
          title: "Foto Berhasil Diperbarui",
          text: "Foto profil baru Anda telah tersimpan.",
          timer: 1500,
          showConfirmButton: false,
          toast: true,
          position: "top-end",
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 w-full">
        <div className="text-left flex-1 min-w-[260px]">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight flex items-center gap-2.5 text-foreground">
            <UserCircle className="h-6 w-6 text-emerald-500 shrink-0" />
            <span>Profil Administrator</span>
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Kelola data diri akun, instansi penugasan, dan keamanan kata sandi Anda.
          </p>
        </div>
      </div>

      {/* Hero Profile Banner Card */}
      <div className="bg-gradient-to-r from-emerald-500/10 via-teal-500/5 to-transparent border border-emerald-500/20 p-6 sm:p-8 rounded-3xl shadow-sm flex flex-col sm:flex-row items-center sm:items-start gap-6 relative overflow-hidden backdrop-blur-md">
        <div className="absolute top-0 right-0 w-72 h-72 bg-emerald-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>

        {/* Avatar with Upload Capability */}
        <div className="relative group shrink-0">
          <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-3xl bg-card border-4 border-background shadow-xl overflow-hidden relative flex items-center justify-center">
            {fotoProfileUrl ? (
              <Image src={fotoProfileUrl} alt="Foto Profil" fill className="object-cover" />
            ) : (
              <UserCircle className="w-16 h-16 text-muted-foreground/30" />
            )}

            {/* Hover overlay to change avatar */}
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white cursor-pointer z-20">
              <UploadButton
                endpoint="imageUploader"
                onUploadBegin={() => setIsUploadingPhoto(true)}
                onClientUploadComplete={async (res) => {
                  if (res && res[0]) {
                    await handlePhotoUploadSuccess(res[0].url);
                  }
                  setIsUploadingPhoto(false);
                }}
                onUploadError={(error: Error) => {
                  MySwal.fire({ icon: "error", title: "Gagal Unggah", text: error.message, confirmButtonColor: "#10b981" });
                  setIsUploadingPhoto(false);
                }}
                appearance={{
                  button: "w-full h-full opacity-0 absolute inset-0 cursor-pointer z-10",
                  container: "w-full h-full absolute inset-0",
                  allowedContent: "hidden"
                }}
              />
              <Camera className="w-6 h-6 mb-1 pointer-events-none" />
              <span className="text-[10px] font-bold pointer-events-none tracking-wider">UBAH FOTO</span>
            </div>
          </div>
          {isUploadingPhoto && (
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-emerald-500 text-white text-[10px] px-2.5 py-0.5 rounded-full font-bold shadow-lg animate-pulse whitespace-nowrap">
              UPLOADING...
            </div>
          )}
        </div>

        {/* Profile Info Summary */}
        <div className="flex-1 text-center sm:text-left space-y-2 z-10">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <span className={`px-3 py-1 text-[11px] font-bold tracking-wider rounded-full uppercase border ${roleBadgeColor}`}>
              {roleName}
            </span>
            {user.dinas?.kodeInstansi && (
              <span className="px-2.5 py-1 text-[10px] font-bold rounded-full bg-muted border border-border text-muted-foreground uppercase">
                {user.dinas.kodeInstansi}
              </span>
            )}
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
            {user.namaLengkap || "Administrator"}
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground font-medium flex items-center justify-center sm:justify-start gap-2">
            <Mail className="w-3.5 h-3.5" />
            <span>{user.email}</span>
          </p>

          <div className="pt-3 flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-muted-foreground border-t border-emerald-500/10 mt-3">
            <div className="flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span className="font-semibold text-foreground">
                {user.dinas?.namaDinas || (isKesbangpol ? "Badan Kesatuan Bangsa dan Politik" : "Instansi Belum Ditentukan")}
              </span>
            </div>
            {user.noTelp && (
              <>
                <div className="hidden sm:block w-1 h-1 rounded-full bg-border"></div>
                <div className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-teal-500 shrink-0" />
                  <span>{user.noTelp}</span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Grid: Edit Profile Information (Left) and Change Password (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* Left Column: Edit Profile */}
        <div className="bg-card p-6 sm:p-8 rounded-3xl border border-border shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-emerald-500"></div>

          <div className="flex items-center justify-between gap-3 mb-6 pb-4 border-b border-border/60">
            <div>
              <h3 className="text-base sm:text-lg font-bold text-foreground flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                  <UserCircle className="w-5 h-5" />
                </div>
                <span>Data Akun Administrator</span>
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                Perbarui nama lengkap dan nomor kontak resmi Anda.
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-5">
            <div className="space-y-1.5">
              <Label htmlFor="namaLengkap" className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Nama Lengkap & Gelar <span className="text-destructive">*</span>
              </Label>
              <Input
                id="namaLengkap"
                value={namaLengkap}
                onChange={(e) => setNamaLengkap(e.target.value)}
                placeholder="Contoh: Budi Santoso, S.Kom"
                required
                className="bg-background border-border focus-visible:ring-emerald-500 rounded-xl text-sm h-11"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="email" className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Email Akun (Login Utama)
                </Label>
                <Lock className="w-3.5 h-3.5 text-muted-foreground/50" />
              </div>
              <Input
                id="email"
                type="email"
                value={user.email}
                disabled
                className="bg-muted/60 border-transparent text-muted-foreground cursor-not-allowed select-none rounded-xl text-sm h-11"
              />
              <p className="text-[11px] text-muted-foreground/70">
                Email terikat dengan akun dan hanya dapat diubah melalui Super Admin.
              </p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="noTelp" className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Nomor WhatsApp / HP
              </Label>
              <Input
                id="noTelp"
                value={noTelp}
                onChange={(e) => setNoTelp(e.target.value)}
                placeholder="Contoh: 08123456789"
                className="bg-background border-border focus-visible:ring-emerald-500 rounded-xl text-sm h-11"
              />
              <p className="text-[11px] text-muted-foreground/70">
                Format: 08xxx atau +62xxx untuk koordinasi peserta magang.
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="dinas" className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Instansi / Dinas Penugasan
                </Label>
                <Lock className="w-3.5 h-3.5 text-muted-foreground/50" />
              </div>
              <Input
                id="dinas"
                value={user.dinas?.namaDinas || (isKesbangpol ? "Badan Kesatuan Bangsa dan Politik" : "Belum ditentukan")}
                disabled
                className="bg-muted/60 border-transparent text-muted-foreground cursor-not-allowed select-none rounded-xl text-sm h-11"
              />
            </div>

            <div className="pt-2 flex justify-end">
              <Button
                type="submit"
                disabled={isSavingProfile}
                className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-600/20 px-6 py-5 rounded-2xl text-xs sm:text-sm font-bold transition-all hover:scale-[1.01] active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
              >
                {isSavingProfile ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Menyimpan...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Simpan Perubahan Profil</span>
                  </>
                )}
              </Button>
            </div>
          </form>
        </div>

        {/* Right Column: Change Password Card */}
        <div className="h-full">
          <ChangePasswordCard 
            title="Ganti Kata Sandi"
            description="Ubah kata sandi akun administrator untuk memperketat keamanan portal."
          />
        </div>
      </div>

      {/* Recent Login Activity Section */}
      <div className="bg-card p-6 sm:p-8 rounded-3xl border border-border shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-border/60">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-foreground flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-500 border border-indigo-500/20">
                <History className="w-5 h-5" />
              </div>
              <span>Riwayat Aktivitas Login Terakhir</span>
            </h3>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1">
              Catatan 5 sesi masuk terakhir akun Anda untuk memonitor akses yang mencurigakan.
            </p>
          </div>
          <Link
            href="/admin-dinas/logs/auth"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline shrink-0"
          >
            <span>Lihat Semua Log</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {recentLogins.length > 0 ? (
          <div className="divide-y divide-border/60">
            {recentLogins.map((log) => (
              <div key={log.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 first:pt-0 last:pb-0">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm font-semibold text-foreground">
                      Login Berhasil
                    </p>
                    <p className="text-[11px] text-muted-foreground truncate max-w-[280px] sm:max-w-md">
                      {log.userAgent || "Perangkat tidak diketahui"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-xs text-muted-foreground self-start sm:self-auto pl-11 sm:pl-0">
                  {log.ipAddress && (
                    <span className="px-2 py-0.5 rounded-md bg-muted text-[11px] font-mono border border-border/80">
                      {log.ipAddress}
                    </span>
                  )}
                  <span className="flex items-center gap-1 text-[11px]">
                    <Clock className="w-3 h-3 text-muted-foreground/70" />
                    {new Date(log.createdAt).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit"
                    })}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-xs sm:text-sm text-muted-foreground">
            Belum ada riwayat login yang tercatat.
          </div>
        )}
      </div>
    </div>
  );
}
