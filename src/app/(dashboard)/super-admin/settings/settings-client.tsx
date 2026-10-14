"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Settings, Globe, Mail, Save, ToggleLeft, ToggleRight, Loader2, Search, UploadCloud, CheckCircle2 } from "lucide-react";
import { updateSystemConfig } from "@/app/actions/settings";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import { useRouter } from "next/navigation";
import { UploadButton } from "@/utils/uploadthing";

const MySwal = withReactContent(Swal);

type TabType = "umum" | "seo" | "email";

export function SettingsClient({ initialConfig }: { initialConfig: any }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabType>("umum");
  const [loading, setLoading] = useState(false);
  
  // States
  const [isRegistrationOpen, setIsRegistrationOpen] = useState(initialConfig.isRegistrationOpen ?? true);
  const [isMaintenanceMode, setIsMaintenanceMode] = useState(initialConfig.isMaintenanceMode ?? false);
  const [announcementIsActive, setAnnouncementIsActive] = useState(initialConfig.announcementIsActive ?? false);
  const [announcementText, setAnnouncementText] = useState(initialConfig.announcementText || "");
  const [maxUploadSizeMb, setMaxUploadSizeMb] = useState(initialConfig.maxUploadSizeMb?.toString() || "5");
  const [contactEmail, setContactEmail] = useState(initialConfig.contactEmail || "");
  const [contactPhone, setContactPhone] = useState(initialConfig.contactPhone || "");
  const [appLogo, setAppLogo] = useState(initialConfig.appLogo || "");
  const [appName, setAppName] = useState(initialConfig.appName || "SIMAGANG");
  const [appSubTitle, setAppSubTitle] = useState(initialConfig.appSubTitle || "KAB. BEKASI");
  const [footerText, setFooterText] = useState(initialConfig.footerText || "Pemkab Bekasi Magang Portal © 2026");
  const [seoTitle, setSeoTitle] = useState(initialConfig.seoTitle || "");
  const [seoDescription, setSeoDescription] = useState(initialConfig.seoDescription || "");
  const [seoKeywords, setSeoKeywords] = useState(initialConfig.seoKeywords || "");
  const [seoImage, setSeoImage] = useState(initialConfig.seoImage || "");
  const [seoIndexingEnabled, setSeoIndexingEnabled] = useState(initialConfig.seoIndexingEnabled ?? true);
  const [smtpSenderName, setSmtpSenderName] = useState(initialConfig.smtpSenderName || "");
  const [smtpHost, setSmtpHost] = useState(initialConfig.smtpHost || "");
  const [smtpPort, setSmtpPort] = useState(initialConfig.smtpPort?.toString() || "");
  const [smtpUser, setSmtpUser] = useState(initialConfig.smtpUser || "");
  const [smtpPass, setSmtpPass] = useState(initialConfig.smtpPass || "");

  // Email Template Messages
  const [mailAcceptedMessage, setMailAcceptedMessage] = useState(initialConfig.mailAcceptedMessage || "");
  const [mailRejectedMessage, setMailRejectedMessage] = useState(initialConfig.mailRejectedMessage || "");
  const [mailVerificationMessage, setMailVerificationMessage] = useState(initialConfig.mailVerificationMessage || "");
  const [mailResetPasswordMessage, setMailResetPasswordMessage] = useState(initialConfig.mailResetPasswordMessage || "");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData();
    formData.append("isRegistrationOpen", isRegistrationOpen.toString());
    formData.append("isMaintenanceMode", isMaintenanceMode.toString());
    formData.append("announcementIsActive", announcementIsActive.toString());
    formData.append("announcementText", announcementText);
    formData.append("maxUploadSizeMb", maxUploadSizeMb);
    formData.append("contactEmail", contactEmail);
    formData.append("contactPhone", contactPhone);
    formData.append("appLogo", appLogo);
    formData.append("appName", appName);
    formData.append("appSubTitle", appSubTitle);
    formData.append("footerText", footerText);
    formData.append("seoTitle", seoTitle);
    formData.append("seoDescription", seoDescription);
    formData.append("seoKeywords", seoKeywords);
    formData.append("seoImage", seoImage);
    formData.append("seoIndexingEnabled", seoIndexingEnabled.toString());
    formData.append("smtpSenderName", smtpSenderName);
    formData.append("smtpHost", smtpHost);
    formData.append("smtpPort", smtpPort);
    formData.append("smtpUser", smtpUser);
    formData.append("smtpPass", smtpPass);
    formData.append("mailAcceptedMessage", mailAcceptedMessage);
    formData.append("mailRejectedMessage", mailRejectedMessage);
    formData.append("mailVerificationMessage", mailVerificationMessage);
    formData.append("mailResetPasswordMessage", mailResetPasswordMessage);

    const res = await updateSystemConfig(formData);

    if (res.error) {
      MySwal.fire("Gagal!", res.error, "error");
    } else {
      MySwal.fire({
        icon: "success",
        title: "Berhasil disimpan",
        text: "Pengaturan sistem berhasil diperbarui.",
        timer: 1500,
        showConfirmButton: false
      });
      router.refresh();
    }
    setLoading(false);
  };

  return (
    <div className="space-y-6 w-full max-w-none">
      {/* Header */}
      <div className="flex flex-row items-center justify-between gap-4 w-full mb-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2 text-foreground">
            <Settings className="h-6 w-6 text-indigo-500" /> Pengaturan Sistem
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Kelola konfigurasi global aplikasi seperti pendaftaran, email, dan SEO.
          </p>
        </div>
      </div>

      {/* Floating Save Button */}
      <div className="fixed bottom-6 right-6 md:bottom-10 md:right-10 z-50 animate-in fade-in slide-in-from-bottom-10 duration-500">
        <Button 
          onClick={handleSubmit} 
          disabled={loading} 
          className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-xl shadow-indigo-500/40 shrink-0 px-6 py-6 rounded-full font-bold text-base transition-all hover:scale-105 hover:shadow-indigo-500/50 active:scale-95"
        >
          {loading ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : <Save className="w-5 h-5 mr-2" />}
          Simpan Perubahan
        </Button>
      </div>

      <div className="flex flex-col gap-6">
        {/* Horizontal Navigation Tabs */}
        <div className="flex flex-row gap-2 border-b border-border/50 pb-2 overflow-x-auto overflow-y-hidden scrollbar-hide">
          <button
            onClick={() => setActiveTab("umum")}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-all whitespace-nowrap ${
              activeTab === "umum" 
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/20" 
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <ToggleLeft className="w-4 h-4" /> Umum (Pendaftaran & Logo)
          </button>
          <button
            onClick={() => setActiveTab("seo")}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-all whitespace-nowrap ${
              activeTab === "seo" 
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/20" 
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <Search className="w-4 h-4" /> SEO & Metadata
          </button>
          <button
            onClick={() => setActiveTab("email")}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-all whitespace-nowrap ${
              activeTab === "email" 
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/20" 
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <Mail className="w-4 h-4" /> Konfigurasi SMTP Email
          </button>
        </div>

        {/* Content Area */}
        <div className="w-full">
          {activeTab === "umum" && (
            <Card className="bg-card/50 border-border/50 shadow-sm rounded-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
              <CardHeader className="bg-muted/30 border-b border-border/50">
                <CardTitle className="text-lg">Pengaturan Umum</CardTitle>
                <CardDescription>Atur status operasional web dan logo utama.</CardDescription>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                <div className="flex items-center justify-between p-4 border rounded-xl bg-background/50">
                  <div className="space-y-0.5">
                    <Label className="text-base font-semibold">Buka Pendaftaran Magang</Label>
                    <p className="text-sm text-muted-foreground">
                      Jika dimatikan, pendaftar baru tidak bisa membuat akun.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsRegistrationOpen(!isRegistrationOpen)}
                    className="text-indigo-600 dark:text-indigo-400 transition-transform active:scale-95"
                  >
                    {isRegistrationOpen ? (
                      <ToggleRight className="w-10 h-10" />
                    ) : (
                      <ToggleLeft className="w-10 h-10 text-muted-foreground" />
                    )}
                  </button>
                </div>

                <div className="flex items-center justify-between p-4 border rounded-xl bg-background/50">
                  <div className="space-y-0.5">
                    <Label className="text-base font-semibold text-amber-600">Mode Pemeliharaan (Maintenance Mode)</Label>
                    <p className="text-sm text-muted-foreground">
                      Jika diaktifkan, semua pengguna selain Super Admin akan dialihkan ke halaman maintenance.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsMaintenanceMode(!isMaintenanceMode)}
                    className="text-amber-600 dark:text-amber-500 transition-transform active:scale-95"
                  >
                    {isMaintenanceMode ? (
                      <ToggleRight className="w-10 h-10" />
                    ) : (
                      <ToggleLeft className="w-10 h-10 text-muted-foreground" />
                    )}
                  </button>
                </div>

                <div className="p-4 border rounded-xl bg-background/50 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label className="text-base font-semibold">Banner Pengumuman Global</Label>
                      <p className="text-sm text-muted-foreground">
                        Tampilkan banner pengumuman khusus di bagian atas halaman.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setAnnouncementIsActive(!announcementIsActive)}
                      className="text-indigo-600 dark:text-indigo-400 transition-transform active:scale-95"
                    >
                      {announcementIsActive ? (
                        <ToggleRight className="w-10 h-10" />
                      ) : (
                        <ToggleLeft className="w-10 h-10 text-muted-foreground" />
                      )}
                    </button>
                  </div>
                  {announcementIsActive && (
                    <Textarea 
                      value={announcementText}
                      onChange={e => setAnnouncementText(e.target.value)}
                      placeholder="Contoh: Server akan dimatikan sementara pada pukul 22:00 WIB untuk pemeliharaan..."
                      className="bg-background resize-none h-20"
                    />
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2 p-4 border rounded-xl bg-background/50">
                    <Label className="text-base font-semibold">Maksimal Upload File (MB)</Label>
                    <p className="text-sm text-muted-foreground mb-2">Batas ukuran upload PDF/Gambar.</p>
                    <Input 
                      type="number"
                      value={maxUploadSizeMb}
                      onChange={e => setMaxUploadSizeMb(e.target.value)}
                      placeholder="5" 
                      className="bg-background"
                    />
                  </div>
                  <div className="space-y-4 p-4 border rounded-xl bg-background/50">
                    <Label className="text-base font-semibold">Kontak Pusat Bantuan</Label>
                    <div className="space-y-2">
                      <Input 
                        value={contactEmail}
                        onChange={e => setContactEmail(e.target.value)}
                        placeholder="Email (contoh: support@bekasikab.go.id)" 
                        className="bg-background"
                      />
                      <Input 
                        value={contactPhone}
                        onChange={e => setContactPhone(e.target.value)}
                        placeholder="No WhatsApp (contoh: +628123456789)" 
                        className="bg-background"
                      />
                    </div>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <Label className="text-base font-semibold">Logo Aplikasi (Sidebar)</Label>
                  <p className="text-sm text-muted-foreground">Logo yang akan ditampilkan di pojok kiri atas dashboard (Rekomendasi ukuran: 128x128px).</p>
                  
                  <div className="flex flex-col sm:flex-row items-center gap-6 p-6 border border-dashed rounded-xl bg-background/30">
                    <div className="h-20 w-20 shrink-0 rounded-2xl border bg-muted flex items-center justify-center overflow-hidden">
                      {appLogo ? (
                        <img src={appLogo} alt="App Logo" className="w-full h-full object-cover" />
                      ) : (
                        <Globe className="w-8 h-8 text-muted-foreground/50" />
                      )}
                    </div>
                    <div className="flex-1 w-full flex flex-col items-center sm:items-start">
                      <UploadButton
                        endpoint="imageUploader"
                        onClientUploadComplete={(res) => {
                          if (res?.[0]) {
                            setAppLogo(res[0].url);
                            MySwal.fire({
                              icon: "success",
                              title: "Upload Berhasil",
                              text: "Logo berhasil diunggah. Jangan lupa klik Simpan Perubahan.",
                              timer: 2000,
                              showConfirmButton: false
                            });
                          }
                        }}
                        onUploadError={(error: Error) => {
                          MySwal.fire("Gagal Upload", error.message, "error");
                        }}
                        appearance={{
                          button: "ut-uploading:cursor-not-allowed bg-indigo-600 text-white rounded-lg px-4 py-2 text-sm font-medium after:bg-indigo-500",
                          allowedContent: "hidden"
                        }}
                      />
                      {appLogo && (
                        <div className="flex items-center gap-2 mt-2 text-xs text-emerald-600 font-medium">
                          <CheckCircle2 className="w-4 h-4" /> Tersimpan sementara
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-4 pt-4 border-t border-border/50">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Nama Aplikasi (Header)</Label>
                      <Input 
                        value={appName}
                        onChange={e => setAppName(e.target.value)}
                        placeholder="Contoh: SIMAGANG" 
                        className="bg-background/50 font-bold"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Sub Judul Aplikasi (Bawah Header)</Label>
                      <Input 
                        value={appSubTitle}
                        onChange={e => setAppSubTitle(e.target.value)}
                        placeholder="Contoh: KAB. BEKASI" 
                        className="bg-background/50 text-emerald-600 uppercase"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Teks Footer (Bawah Menu Kiri)</Label>
                    <Input 
                      value={footerText}
                      onChange={e => setFooterText(e.target.value)}
                      placeholder="Contoh: Pemkab Bekasi Magang Portal © 2026" 
                      className="bg-background/50 text-xs"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "seo" && (
            <Card className="bg-card/50 border-border/50 shadow-sm rounded-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
              <CardHeader className="bg-muted/30 border-b border-border/50">
                <CardTitle className="text-lg">SEO & Metadata</CardTitle>
                <CardDescription>Pengaturan untuk mesin pencari seperti Google (Search Engine Optimization).</CardDescription>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                {/* Search Engine Indexing Switch */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-5 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-teal-500/5 to-transparent border border-emerald-500/20 gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Label className="text-base font-bold text-foreground">
                        Pengindeksan Mesin Pencari (SEO Indexing)
                      </Label>
                      {seoIndexingEnabled ? (
                        <span className="text-[10px] font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 uppercase">
                          INDEX & FOLLOW (Aktif)
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-red-500/20 text-red-600 dark:text-red-400 border border-red-500/30 uppercase">
                          NOINDEX & NOFOLLOW (Mati)
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {seoIndexingEnabled 
                        ? "Website diizinkan untuk diindeks dan dapat ditemukan di hasil pencarian Google, Bing, dll."
                        : "Website disetel ke NOINDEX (Tersembunyi dari hasil pencarian mesin pencari Google)."}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSeoIndexingEnabled(!seoIndexingEnabled)}
                    className={`relative inline-flex h-8 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      seoIndexingEnabled ? "bg-emerald-600" : "bg-slate-300 dark:bg-slate-700"
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-7 w-7 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                        seoIndexingEnabled ? "translate-x-6" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>

                <div className="space-y-4">
                  <Label className="text-base font-semibold">OpenGraph Image (Logo Sosmed)</Label>
                  <p className="text-sm text-muted-foreground">Gambar yang muncul ketika link web dibagikan di WhatsApp, Twitter, FB, dll. (Rekomendasi ukuran: 1200x630px).</p>
                  
                  <div className="flex flex-col sm:flex-row items-center gap-6 p-6 border border-dashed rounded-xl bg-background/30">
                    <div className="h-32 w-48 shrink-0 rounded-xl border bg-muted flex items-center justify-center overflow-hidden">
                      {seoImage ? (
                        <img src={seoImage} alt="SEO Meta" className="w-full h-full object-cover" />
                      ) : (
                        <Globe className="w-10 h-10 text-muted-foreground/50" />
                      )}
                    </div>
                    <div className="flex-1 w-full flex flex-col items-center sm:items-start">
                      <UploadButton
                        endpoint="imageUploader"
                        onClientUploadComplete={(res) => {
                          if (res?.[0]) {
                            setSeoImage(res[0].url);
                            MySwal.fire({
                              icon: "success",
                              title: "Upload Berhasil",
                              text: "Gambar SEO berhasil diunggah. Jangan lupa klik Simpan Perubahan.",
                              timer: 2000,
                              showConfirmButton: false
                            });
                          }
                        }}
                        onUploadError={(error: Error) => {
                          MySwal.fire("Gagal Upload", error.message, "error");
                        }}
                        appearance={{
                          button: "ut-uploading:cursor-not-allowed bg-indigo-600 text-white rounded-lg px-4 py-2 text-sm font-medium after:bg-indigo-500",
                          allowedContent: "hidden"
                        }}
                      />
                      {seoImage && (
                        <div className="flex items-center gap-2 mt-2 text-xs text-emerald-600 font-medium">
                          <CheckCircle2 className="w-4 h-4" /> Tersimpan sementara
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-4 pt-4 border-t border-border/50">
                  <div className="space-y-2">
                    <Label>Website Title (Judul)</Label>
                    <Input 
                      value={seoTitle}
                      onChange={e => setSeoTitle(e.target.value)}
                      placeholder="SIMAGANG - Portal Magang" 
                      className="bg-background/50"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Meta Description</Label>
                    <Textarea 
                      value={seoDescription}
                      onChange={e => setSeoDescription(e.target.value)}
                      placeholder="Deskripsi singkat tentang web ini..."
                      className="bg-background/50 resize-none h-24"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Meta Keywords</Label>
                    <Input 
                      value={seoKeywords}
                      onChange={e => setSeoKeywords(e.target.value)}
                      placeholder="magang, pemkab bekasi, simagang"
                      className="bg-background/50"
                    />
                    <p className="text-xs text-muted-foreground">Pisahkan dengan koma.</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "email" && (
            <div className="space-y-6">
              <Card className="bg-card/50 border-border/50 shadow-sm rounded-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
              <CardHeader className="bg-muted/30 border-b border-border/50">
                <CardTitle className="text-lg">Pengaturan SMTP</CardTitle>
                <CardDescription>Konfigurasi untuk pengiriman email verifikasi. Jika dikosongkan, sistem akan mencoba mengambil dari file .env.</CardDescription>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>SMTP Host</Label>
                    <Input 
                      value={smtpHost}
                      onChange={e => setSmtpHost(e.target.value)}
                      placeholder="smtp.gmail.com" 
                      className="bg-background/50"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>SMTP Port</Label>
                    <Input 
                      type="number"
                      value={smtpPort}
                      onChange={e => setSmtpPort(e.target.value)}
                      placeholder="465" 
                      className="bg-background/50"
                    />
                  </div>
                </div>
                
                <div className="space-y-2 pt-4 border-t border-border/50">
                  <Label>Nama Pengirim Email (Sender Name)</Label>
                  <Input 
                    type="text"
                    value={smtpSenderName}
                    onChange={e => setSmtpSenderName(e.target.value)}
                    placeholder="SIMAGANG BKD" 
                    className="bg-background/50"
                  />
                  <p className="text-xs text-muted-foreground">Nama yang akan muncul sebagai pengirim email, contoh: SIMAGANG BKD.</p>
                </div>

                <div className="space-y-2">
                  <Label>Email Pengirim (SMTP User)</Label>
                  <Input 
                    type="email"
                    value={smtpUser}
                    onChange={e => setSmtpUser(e.target.value)}
                    placeholder="email.anda@gmail.com" 
                    className="bg-background/50"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Password Aplikasi (SMTP Pass)</Label>
                  <Input 
                    type="password"
                    value={smtpPass}
                    onChange={e => setSmtpPass(e.target.value)}
                    placeholder="••••••••••••" 
                    className="bg-background/50 font-mono tracking-widest"
                  />
                  <p className="text-xs text-muted-foreground">Gunakan App Password dari Google Account.</p>
                </div>
              </CardContent>
            </Card>

            {/* Template Pesan Email Card */}
            <Card className="bg-card/50 border-border/50 shadow-sm rounded-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
              <CardHeader className="bg-muted/30 border-b border-border/50">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Mail className="w-5 h-5 text-emerald-500" /> Template Pesan Notifikasi Email
                </CardTitle>
                <CardDescription>
                  Kelola isi pesan/kalimat yang dikirimkan ke email peserta untuk berbagai peristiwa (ACC lamaran, penolakan, verifikasi akun, dan reset sandi).
                </CardDescription>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="font-bold text-sm text-emerald-600 dark:text-emerald-400">
                      Pesan Email: Lamaran Diterima (ACC Dinas)
                    </Label>
                    <span className="text-[10px] font-semibold text-muted-foreground bg-muted px-2 py-0.5 rounded">
                      Status DITERIMA
                    </span>
                  </div>
                  <Textarea
                    value={mailAcceptedMessage}
                    onChange={e => setMailAcceptedMessage(e.target.value)}
                    placeholder="Contoh: Kabar baik! Lamaran magang Anda telah DISETUJUI (ACC) oleh instansi terkait. Silakan ikuti instruksi lebih lanjut di dashboard pendaftaran."
                    className="bg-background/50 resize-none h-24"
                  />
                  <p className="text-xs text-muted-foreground">
                    Kalimat utama yang akan dibaca peserta saat membuka email bahwa lamaran mereka disetujui (ACC).
                  </p>
                </div>

                <div className="space-y-2 pt-4 border-t border-border/50">
                  <div className="flex items-center justify-between">
                    <Label className="font-bold text-sm text-red-600 dark:text-red-400">
                      Pesan Email: Lamaran Ditolak
                    </Label>
                    <span className="text-[10px] font-semibold text-muted-foreground bg-muted px-2 py-0.5 rounded">
                      Status DITOLAK
                    </span>
                  </div>
                  <Textarea
                    value={mailRejectedMessage}
                    onChange={e => setMailRejectedMessage(e.target.value)}
                    placeholder="Contoh: Terima kasih atas minat Anda. Berdasarkan seleksi berkas dari pihak instansi, lamaran magang Anda belum dapat diterima saat ini. Jangan berkecil hati dan tetap semangat!"
                    className="bg-background/50 resize-none h-24"
                  />
                  <p className="text-xs text-muted-foreground">
                    Kalimat yang dibaca peserta jika lamarannya ditolak oleh instansi.
                  </p>
                </div>

                <div className="space-y-2 pt-4 border-t border-border/50">
                  <div className="flex items-center justify-between">
                    <Label className="font-bold text-sm text-blue-600 dark:text-blue-400">
                      Pesan Email: Verifikasi Akun Baru
                    </Label>
                    <span className="text-[10px] font-semibold text-muted-foreground bg-muted px-2 py-0.5 rounded">
                      Pendaftaran Baru
                    </span>
                  </div>
                  <Textarea
                    value={mailVerificationMessage}
                    onChange={e => setMailVerificationMessage(e.target.value)}
                    placeholder="Contoh: Terima kasih telah mendaftar di portal SIMAGANG. Selangkah lagi untuk menyelesaikan pendaftaran Anda. Silakan verifikasi alamat email Anda dengan mengklik tombol di bawah ini:"
                    className="bg-background/50 resize-none h-24"
                  />
                  <p className="text-xs text-muted-foreground">
                    Pesan pengantar yang dikirim saat pengguna mendaftarkan akun baru.
                  </p>
                </div>

                <div className="space-y-2 pt-4 border-t border-border/50">
                  <div className="flex items-center justify-between">
                    <Label className="font-bold text-sm text-amber-600 dark:text-amber-400">
                      Pesan Email: Reset Kata Sandi
                    </Label>
                    <span className="text-[10px] font-semibold text-muted-foreground bg-muted px-2 py-0.5 rounded">
                      Lupa Password
                    </span>
                  </div>
                  <Textarea
                    value={mailResetPasswordMessage}
                    onChange={e => setMailResetPasswordMessage(e.target.value)}
                    placeholder="Contoh: Kami menerima permintaan untuk mereset kata sandi akun SIMAGANG Anda. Klik tombol di bawah ini untuk membuat kata sandi baru:"
                    className="bg-background/50 resize-none h-24"
                  />
                  <p className="text-xs text-muted-foreground">
                    Pesan instruksi yang dikirimkan saat pengguna meminta pengaturan ulang kata sandi.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
          )}
        </div>
      </div>
    </div>
  );
}
