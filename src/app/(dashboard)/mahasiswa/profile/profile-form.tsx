"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { updateProfile, updateFileDirectly } from "@/app/actions/profile";
import { UploadDropzone, UploadButton } from "@/utils/uploadthing";
import { CheckCircle2, FileText, FileBadge, FileArchive, UserCircle, Camera, Pencil, Lock, X, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import { useSession } from "next-auth/react";
import { ChangePasswordCard } from "@/components/change-password-card";

const MySwal = withReactContent(Swal);

export function ProfileForm({ user }: { user: any }) {
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const router = useRouter();
  const { update } = useSession();

  // File states
  const [fileCvUrl, setFileCvUrl] = useState<string>(user.fileCv || "");
  const [fileSuratUrl, setFileSuratUrl] = useState<string>(user.fileSuratKampus || "");
  const [fileKtpUrl, setFileKtpUrl] = useState<string>(user.fileKtp || "");
  const [fileKtmUrl, setFileKtmUrl] = useState<string>(user.fileKtm || "");
  const [fotoProfileUrl, setFotoProfileUrl] = useState<string>(user.fotoProfile || "");
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

  async function handleAutoSave(fieldName: "fileCv" | "fileSuratKampus" | "fileKtp" | "fileKtm" | "fotoProfile", url: string) {
    if (!url) return;
    const res = await updateFileDirectly(fieldName, url);
    if (res.error) {
      MySwal.fire({
        icon: "error",
        title: "Gagal Tersimpan",
        text: `Gagal auto-save ${fieldName}: ${res.error}`,
        confirmButtonColor: "#10b981",
      });
    } else {
      await update();
      router.refresh();
    }
  }

  async function onSubmit(formData: FormData) {
    setLoading(true);
    // Submit only textual data, files are auto-saved
    const res = await updateProfile(formData);
    setLoading(false);

    if (res.error) {
      MySwal.fire({
        icon: "error",
        title: "Oops...",
        text: res.error,
        confirmButtonColor: "#10b981",
      });
    } else {
      setIsEditing(false);
      MySwal.fire({
        icon: "success",
        title: "Berhasil!",
        text: "Data profil berhasil diperbarui!",
        timer: 2000,
        showConfirmButton: false,
        toast: true,
        position: "top-end",
      });
      await update();
      router.refresh();
    }
  }

  const [formValues, setFormValues] = useState({
    namaLengkap: user.namaLengkap ?? "",
    email: user.email ?? "",
    nik: user.nik ?? "",
    ttl: user.ttl ?? "",
    noTelp: user.noTelp ?? "",
    jenjangPendidikan: user.jenjangPendidikan ?? "S1",
    asalKampus: user.asalKampus ?? "",
    jurusan: user.jurusan ?? "",
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormValues(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const requiredFields = [
    user.namaLengkap,
    user.nik,
    user.ttl,
    user.noTelp,
    user.asalKampus,
    user.jurusan,
    user.fileCv,
    user.fileSuratKampus,
    user.fileKtp,
    user.fileKtm,
    user.fotoProfile
  ];
  const filledFields = requiredFields.filter(field => field && String(field).trim() !== "").length;
  const completionPercentage = Math.round((filledFields / requiredFields.length) * 100);

  return (
    <div className="space-y-8 mt-2">
      {/* Horizontal Header Profile */}
      <div className="bg-gradient-to-r from-emerald-500/10 via-teal-500/5 to-transparent border border-emerald-500/20 p-6 sm:p-8 rounded-3xl shadow-sm flex max-sm:flex-col items-center justify-between gap-6 sm:gap-8 relative overflow-hidden backdrop-blur-md w-full">
        {/* Background Decoration */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>

        <div className="relative group mx-auto sm:mx-0 shrink-0">
          <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-full bg-card border-4 border-background shadow-xl overflow-hidden relative flex items-center justify-center">
            {fotoProfileUrl ? (
              <Image src={fotoProfileUrl} alt="Foto Profil" fill className="object-cover" />
            ) : (
              <UserCircle className="w-20 h-20 text-muted-foreground/30" />
            )}

            {/* Upload Overlay */}
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <UploadButton
                endpoint="imageUploader"
                onUploadBegin={() => setIsUploadingPhoto(true)}
                onClientUploadComplete={async (res) => {
                  if (res && res[0]) {
                    setFotoProfileUrl(res[0].url);
                    await handleAutoSave("fotoProfile", res[0].url);
                    update(); // Perbarui session NextAuth agar navbar langsung berubah
                  }
                  setIsUploadingPhoto(false);
                }}
                onUploadError={(error: Error) => {
                  MySwal.fire({ icon: "error", title: "Error", text: error.message, confirmButtonColor: "#10b981" });
                  setIsUploadingPhoto(false);
                }}
                appearance={{
                  button: "w-full h-full opacity-0 absolute inset-0 cursor-pointer z-10",
                  container: "w-full h-full absolute inset-0",
                  allowedContent: "hidden"
                }}
              />
              <div className="flex flex-col items-center text-white pointer-events-none">
                <Camera className="w-8 h-8 mb-1" />
                <span className="text-[10px] font-bold">GANTI FOTO</span>
              </div>
            </div>
          </div>
          {isUploadingPhoto && (
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-emerald-500 text-white text-[10px] px-2 py-0.5 rounded-full font-bold shadow-lg animate-pulse">
              UPLOADING...
            </div>
          )}
        </div>

        <div className="flex flex-col items-start text-left max-sm:items-center max-sm:text-center space-y-2 z-10 pt-2 flex-1 w-full">
          <div className="inline-block px-3 py-1 bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 text-[10px] font-bold tracking-widest rounded-full uppercase mb-1">
            {user.jenjangPendidikan === "SMK" ? "Siswa SMK / Sederajat" : `Peserta Magang (${user.jenjangPendidikan || "S1"})`}
          </div>
          <h2 className="text-3xl font-extrabold text-foreground tracking-tight">{user.namaLengkap || "Belum diatur"}</h2>
          <p className="text-muted-foreground font-medium break-words">{user.email}</p>

          <div className="flex flex-wrap items-center justify-start max-sm:justify-center gap-4 mt-4 pt-4 border-t border-emerald-500/10 w-full">
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">Jenjang:</span> {user.jenjangPendidikan || "S1"}
            </div>
            <div className="hidden sm:block w-1 h-1 rounded-full bg-border"></div>
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">Asal Sekolah/Kampus:</span> {user.asalKampus || "-"}
            </div>
            <div className="hidden sm:block w-1 h-1 rounded-full bg-border"></div>
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">Jurusan:</span> {user.jurusan || "-"}
            </div>
          </div>
        </div>

        {/* Profile Completion Widget */}
        <div className="max-md:hidden flex flex-col items-center justify-center p-5 bg-background/40 backdrop-blur-md rounded-3xl border border-border/50 shadow-sm w-36 h-36 relative z-10 shrink-0 group hover:border-emerald-500/30 transition-all">
          <div className="relative flex items-center justify-center w-16 h-16 mb-2">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-muted/30" />
              <circle cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="8" fill="transparent"
                strokeDasharray="251.2"
                strokeDashoffset={251.2 - (251.2 * completionPercentage) / 100}
                className="text-emerald-500 transition-all duration-1000 ease-in-out"
                strokeLinecap="round" />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-sm font-extrabold text-foreground">{completionPercentage}%</span>
            </div>
          </div>
          <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest text-center group-hover:text-emerald-600 transition-colors">Kelengkapan</span>
        </div>
      </div>

      {/* Main Form Section */}
      <form action={onSubmit} className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-6 bg-card p-6 md:p-8 rounded-3xl border border-border shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500 rounded-l-3xl"></div>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                <UserCircle className="w-5 h-5 text-emerald-500" /> Informasi Pribadi
              </h3>
              {!isEditing ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsEditing(true)}
                  className="h-8 gap-1.5 rounded-xl border-emerald-500/30 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-xs font-semibold cursor-pointer shadow-none"
                >
                  <Pencil className="w-3.5 h-3.5" /> Edit Data
                </Button>
              ) : (
                <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-500/15 px-2.5 py-1 rounded-full border border-emerald-500/25 flex items-center gap-1">
                  <Pencil className="w-3 h-3" /> Mode Edit Aktif
                </span>
              )}
            </div>

            <div className="space-y-5">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="namaLengkap" className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Nama Lengkap</Label>
                  {!isEditing && <Lock className="w-3 h-3 text-muted-foreground/50" />}
                </div>
                <Input
                  id="namaLengkap"
                  name="namaLengkap"
                  value={formValues.namaLengkap}
                  onChange={handleInputChange}
                  readOnly={!isEditing}
                  required
                  className={!isEditing ? "bg-muted/40 text-muted-foreground border-border/40 cursor-not-allowed select-none focus-visible:ring-0" : "bg-background shadow-none border-border focus-visible:ring-emerald-500"}
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="email" className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Email (Akun)</Label>
                  <Lock className="w-3 h-3 text-muted-foreground/50" />
                </div>
                <Input
                  id="email"
                  type="email"
                  name="email"
                  value={formValues.email}
                  disabled
                  className="bg-muted/60 shadow-none border-transparent text-muted-foreground cursor-not-allowed select-none"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="nik" className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">NIK KTP</Label>
                  {!isEditing && <Lock className="w-3 h-3 text-muted-foreground/50" />}
                </div>
                <Input
                  id="nik"
                  name="nik"
                  value={formValues.nik}
                  onChange={handleInputChange}
                  readOnly={!isEditing}
                  placeholder="3216xxxxxxxx"
                  required
                  className={!isEditing ? "bg-muted/40 text-muted-foreground border-border/40 cursor-not-allowed select-none focus-visible:ring-0" : "bg-background shadow-none border-border focus-visible:ring-emerald-500"}
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="ttl" className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Tempat, Tanggal Lahir</Label>
                  {!isEditing && <Lock className="w-3 h-3 text-muted-foreground/50" />}
                </div>
                <Input
                  id="ttl"
                  name="ttl"
                  value={formValues.ttl}
                  onChange={handleInputChange}
                  readOnly={!isEditing}
                  placeholder="Bekasi, 17 Agustus 2004"
                  required
                  className={!isEditing ? "bg-muted/40 text-muted-foreground border-border/40 cursor-not-allowed select-none focus-visible:ring-0" : "bg-background shadow-none border-border focus-visible:ring-emerald-500"}
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="noTelp" className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Nomor WhatsApp</Label>
                  {!isEditing && <Lock className="w-3 h-3 text-muted-foreground/50" />}
                </div>
                <Input
                  id="noTelp"
                  name="noTelp"
                  value={formValues.noTelp}
                  onChange={handleInputChange}
                  readOnly={!isEditing}
                  placeholder="0812xxxxxxxx"
                  required
                  className={!isEditing ? "bg-muted/40 text-muted-foreground border-border/40 cursor-not-allowed select-none focus-visible:ring-0" : "bg-background shadow-none border-border focus-visible:ring-emerald-500"}
                />
              </div>
            </div>
          </div>

          <div className="space-y-6 bg-card p-6 md:p-8 rounded-3xl border border-border shadow-sm relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1 h-full bg-blue-500 rounded-l-3xl"></div>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                <FileBadge className="w-5 h-5 text-blue-500" /> Informasi Akademik
              </h3>
              {!isEditing && (
                <span className="text-[11px] font-medium text-muted-foreground flex items-center gap-1">
                  <Lock className="w-3 h-3" /> Terkunci
                </span>
              )}
            </div>

            <div className="space-y-5">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="jenjangPendidikan" className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Jenjang Pendidikan <span className="text-destructive">*</span>
                  </Label>
                  {!isEditing && <Lock className="w-3 h-3 text-muted-foreground/50" />}
                </div>
                {isEditing ? (
                  <div className="relative">
                    <select
                      id="jenjangPendidikan"
                      name="jenjangPendidikan"
                      value={formValues.jenjangPendidikan}
                      onChange={handleInputChange}
                      required
                      className="w-full h-11 px-3.5 bg-background border border-border rounded-xl text-sm font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all cursor-pointer shadow-sm"
                    >
                      <option value="SMK">SMK / Sederajat</option>
                      <option value="D3">D3 (Diploma Tiga)</option>
                      <option value="D4">D4 (Sarjana Terapan)</option>
                      <option value="S1">S1 (Sarjana)</option>
                    </select>
                  </div>
                ) : (
                  <Input
                    id="jenjangPendidikan"
                    name="jenjangPendidikan"
                    value={
                      formValues.jenjangPendidikan === "SMK" ? "SMK / Sederajat" :
                      formValues.jenjangPendidikan === "D3" ? "D3 (Diploma Tiga)" :
                      formValues.jenjangPendidikan === "D4" ? "D4 (Sarjana Terapan)" :
                      formValues.jenjangPendidikan === "S1" ? "S1 (Sarjana)" :
                      formValues.jenjangPendidikan || "S1 (Sarjana)"
                    }
                    readOnly
                    className="bg-muted/40 text-muted-foreground border-border/40 cursor-not-allowed select-none focus-visible:ring-0 font-medium"
                  />
                )}
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  Menentukan format gelar dan penulisan pada Surat Pengantar Kesbangpol serta dokumen penerimaan resmi.
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="asalKampus" className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    {formValues.jenjangPendidikan === "SMK" ? "Asal Sekolah (SMK/Sederajat)" : "Asal Sekolah / Perguruan Tinggi"}
                  </Label>
                  {!isEditing && <Lock className="w-3 h-3 text-muted-foreground/50" />}
                </div>
                <Input
                  id="asalKampus"
                  name="asalKampus"
                  value={formValues.asalKampus}
                  onChange={handleInputChange}
                  readOnly={!isEditing}
                  placeholder={formValues.jenjangPendidikan === "SMK" ? "Contoh: SMKN 1 Cikarang Pusat" : "Contoh: SMKN 1 Cikarang / Universitas Indonesia"}
                  required
                  className={!isEditing ? "bg-muted/40 text-muted-foreground border-border/40 cursor-not-allowed select-none focus-visible:ring-0" : "bg-background shadow-none border-border focus-visible:ring-emerald-500"}
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="jurusan" className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    {formValues.jenjangPendidikan === "SMK" ? "Kompetensi Keahlian / Jurusan SMK" : "Program Studi / Jurusan"}
                  </Label>
                  {!isEditing && <Lock className="w-3 h-3 text-muted-foreground/50" />}
                </div>
                <Input
                  id="jurusan"
                  name="jurusan"
                  value={formValues.jurusan}
                  onChange={handleInputChange}
                  readOnly={!isEditing}
                  placeholder={formValues.jenjangPendidikan === "SMK" ? "Contoh: Rekayasa Perangkat Lunak / Teknik Komputer dan Jaringan" : "Contoh: Teknik Informatika / Sistem Informasi"}
                  required
                  className={!isEditing ? "bg-muted/40 text-muted-foreground border-border/40 cursor-not-allowed select-none focus-visible:ring-0" : "bg-background shadow-none border-border focus-visible:ring-emerald-500"}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6 bg-card p-6 md:p-8 rounded-3xl border border-border shadow-sm relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-amber-500 rounded-l-3xl"></div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-sm font-bold text-foreground flex items-center gap-2 mb-1">
                <FileArchive className="w-5 h-5 text-amber-500" /> Dokumen Persyaratan
              </h3>
              <p className="text-xs text-muted-foreground">
                Unggah berkas resmi Anda (otomatis tersimpan). Format PDF (Maksimal 4MB). Riwayat pembaruan berkas profil dibatasi 5 versi terakhir.
              </p>
            </div>
            <a
              href="/mahasiswa/profile/logs"
              className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 shrink-0"
            >
              Lihat Riwayat Profil (Maks 5) →
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Document CV */}
            <div className="space-y-3 bg-muted/20 p-4 rounded-2xl border border-border/50">
              <h4 className="text-sm font-semibold flex items-center gap-2"><FileText className="w-4 h-4 text-emerald-500" /> Curriculum Vitae</h4>
              {fileCvUrl ? (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-2 p-3 bg-emerald-500/10 text-emerald-600 rounded-xl border border-emerald-500/20 text-xs font-medium">
                    <CheckCircle2 className="h-4 w-4 shrink-0" /> CV Tersimpan Otomatis
                  </div>
                  <Button type="button" variant="outline" size="sm" onClick={() => setFileCvUrl("")} className="text-xs w-full rounded-xl">Ganti File</Button>
                </div>
              ) : (
                <div className="bg-background rounded-xl border border-dashed border-border/80 p-1 hover:border-emerald-500/50 transition-colors">
                  <UploadDropzone
                    endpoint="documentUploader"
                    onClientUploadComplete={(res) => {
                      if (res && res[0]) {
                        setFileCvUrl(res[0].url);
                        handleAutoSave("fileCv", res[0].url);
                      }
                    }}
                    onUploadError={(error: Error) => { MySwal.fire({ icon: "error", title: "Error", text: error.message, confirmButtonColor: "#10b981" }); }}
                    className="ut-button:bg-emerald-500 ut-button:ut-readying:bg-emerald-500/50 ut-button:w-full ut-button:rounded-lg py-4"
                  />
                </div>
              )}
            </div>

            {/* Document Surat Pengantar */}
            <div className="space-y-3 bg-muted/20 p-4 rounded-2xl border border-border/50">
              <h4 className="text-sm font-semibold flex items-center gap-2"><FileBadge className="w-4 h-4 text-blue-500" /> Surat Pengantar (Sekolah/Kampus)</h4>
              {fileSuratUrl ? (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-2 p-3 bg-blue-500/10 text-blue-600 rounded-xl border border-blue-500/20 text-xs font-medium">
                    <CheckCircle2 className="h-4 w-4 shrink-0" /> Surat Tersimpan Otomatis
                  </div>
                  <Button type="button" variant="outline" size="sm" onClick={() => setFileSuratUrl("")} className="text-xs w-full rounded-xl">Ganti File</Button>
                </div>
              ) : (
                <div className="bg-background rounded-xl border border-dashed border-border/80 p-1 hover:border-blue-500/50 transition-colors">
                  <UploadDropzone
                    endpoint="documentUploader"
                    onClientUploadComplete={(res) => {
                      if (res && res[0]) {
                        setFileSuratUrl(res[0].url);
                        handleAutoSave("fileSuratKampus", res[0].url);
                      }
                    }}
                    onUploadError={(error: Error) => { MySwal.fire({ icon: "error", title: "Error", text: error.message, confirmButtonColor: "#10b981" }); }}
                    className="ut-button:bg-blue-500 ut-button:ut-readying:bg-blue-500/50 ut-button:w-full ut-button:rounded-lg py-4"
                  />
                </div>
              )}
            </div>

            {/* Document KTP */}
            <div className="space-y-3 bg-muted/20 p-4 rounded-2xl border border-border/50">
              <h4 className="text-sm font-semibold flex items-center gap-2"><FileArchive className="w-4 h-4 text-amber-500" /> KTP (Siswa/Mahasiswa)</h4>
              {fileKtpUrl ? (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-2 p-3 bg-amber-500/10 text-amber-600 rounded-xl border border-amber-500/20 text-xs font-medium">
                    <CheckCircle2 className="h-4 w-4 shrink-0" /> KTP Tersimpan Otomatis
                  </div>
                  <Button type="button" variant="outline" size="sm" onClick={() => setFileKtpUrl("")} className="text-xs w-full rounded-xl">Ganti File</Button>
                </div>
              ) : (
                <div className="bg-background rounded-xl border border-dashed border-border/80 p-1 hover:border-amber-500/50 transition-colors">
                  <UploadDropzone
                    endpoint="documentUploader"
                    onClientUploadComplete={(res) => {
                      if (res && res[0]) {
                        setFileKtpUrl(res[0].url);
                        handleAutoSave("fileKtp", res[0].url);
                      }
                    }}
                    onUploadError={(error: Error) => { MySwal.fire({ icon: "error", title: "Error", text: error.message, confirmButtonColor: "#10b981" }); }}
                    className="ut-button:bg-amber-500 ut-button:ut-readying:bg-amber-500/50 ut-button:w-full ut-button:rounded-lg py-4"
                  />
                </div>
              )}
            </div>

            {/* Document KTM */}
            <div className="space-y-3 bg-muted/20 p-4 rounded-2xl border border-border/50">
              <h4 className="text-sm font-semibold flex items-center gap-2"><FileBadge className="w-4 h-4 text-indigo-500" /> KTM / Kartu Pelajar</h4>
              {fileKtmUrl ? (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-2 p-3 bg-indigo-500/10 text-indigo-600 rounded-xl border border-indigo-500/20 text-xs font-medium">
                    <CheckCircle2 className="h-4 w-4 shrink-0" /> KTM Tersimpan Otomatis
                  </div>
                  <Button type="button" variant="outline" size="sm" onClick={() => setFileKtmUrl("")} className="text-xs w-full rounded-xl">Ganti File</Button>
                </div>
              ) : (
                <div className="bg-background rounded-xl border border-dashed border-border/80 p-1 hover:border-indigo-500/50 transition-colors">
                  <UploadDropzone
                    endpoint="documentUploader"
                    onClientUploadComplete={(res) => {
                      if (res && res[0]) {
                        setFileKtmUrl(res[0].url);
                        handleAutoSave("fileKtm", res[0].url);
                      }
                    }}
                    onUploadError={(error: Error) => { MySwal.fire({ icon: "error", title: "Error", text: error.message, confirmButtonColor: "#10b981" }); }}
                    className="ut-button:bg-indigo-500 ut-button:ut-readying:bg-indigo-500/50 ut-button:w-full ut-button:rounded-lg py-4"
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sticky Mobile Button & Desktop Button */}
        <div className="max-sm:fixed max-sm:bottom-0 max-sm:left-0 max-sm:w-full max-sm:p-4 max-sm:bg-background/80 max-sm:backdrop-blur-md max-sm:border-t max-sm:border-border/50 max-sm:z-50 sm:flex sm:justify-end sm:pt-4 transition-all pb-safe">
          {!isEditing ? (
            <Button
              type="button"
              onClick={() => setIsEditing(true)}
              className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white shadow-xl shadow-emerald-600/20 px-8 py-6 text-sm font-bold rounded-2xl transition-all hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Pencil className="w-4 h-4" /> Edit Data Profil
            </Button>
          ) : (
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setFormValues({
                    namaLengkap: user.namaLengkap ?? "",
                    email: user.email ?? "",
                    nik: user.nik ?? "",
                    ttl: user.ttl ?? "",
                    noTelp: user.noTelp ?? "",
                    jenjangPendidikan: user.jenjangPendidikan ?? "S1",
                    asalKampus: user.asalKampus ?? "",
                    jurusan: user.jurusan ?? "",
                  });
                  setIsEditing(false);
                }}
                className="w-1/2 sm:w-auto px-6 py-6 text-sm font-semibold rounded-2xl border-border cursor-pointer"
              >
                <X className="w-4 h-4 mr-1.5" /> Batal
              </Button>
              <Button
                type="submit"
                disabled={loading}
                className="w-1/2 sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white shadow-xl shadow-emerald-600/20 px-8 py-6 text-sm font-bold rounded-2xl transition-all hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? (
                  "Menyimpan Data..."
                ) : (
                  <>
                    <Save className="w-4 h-4" /> Simpan Data Profil
                  </>
                )}
              </Button>
            </div>
          )}
        </div>
      </form>
      
      {/* Keamanan & Ganti Kata Sandi */}
      <div className="pt-2">
        <ChangePasswordCard />
      </div>

      {/* Spacer for mobile to prevent content from hiding behind sticky button */}
      <div className="h-20 sm:hidden"></div>
    </div>
  );
}
