"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Settings, Globe, Mail, Save, ToggleLeft, ToggleRight, Loader2, Search, UploadCloud, CheckCircle2, BarChart3, LineChart, Code2, ExternalLink, Eye, Palette, Check, Sparkles, X } from "lucide-react";
import { updateSystemConfig } from "@/app/actions/settings";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import { useRouter } from "next/navigation";
import { UploadButton } from "@/utils/uploadthing";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { MAIL_THEMES, MailThemeConfig } from "@/lib/mail-themes";

const MySwal = withReactContent(Swal);

type TabType = "umum" | "seo" | "email";
type PreviewType = "accepted" | "rejected" | "verification" | "reset";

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
  const [googleSiteVerification, setGoogleSiteVerification] = useState(initialConfig.googleSiteVerification || "");
  const [bingSiteVerification, setBingSiteVerification] = useState(initialConfig.bingSiteVerification || "");
  const [googleAnalyticsId, setGoogleAnalyticsId] = useState(initialConfig.googleAnalyticsId || "");
  const [googleTagManagerId, setGoogleTagManagerId] = useState(initialConfig.googleTagManagerId || "");
  const [seoCanonicalUrl, setSeoCanonicalUrl] = useState(initialConfig.seoCanonicalUrl || "");
  const [seoAuthor, setSeoAuthor] = useState(initialConfig.seoAuthor || "Pemerintah Kabupaten Bekasi");
  const [customHeadScripts, setCustomHeadScripts] = useState(initialConfig.customHeadScripts || "");
  const [smtpSenderName, setSmtpSenderName] = useState(initialConfig.smtpSenderName || "");
  const [smtpHost, setSmtpHost] = useState(initialConfig.smtpHost || "");
  const [smtpPort, setSmtpPort] = useState(initialConfig.smtpPort?.toString() || "");
  const [smtpUser, setSmtpUser] = useState(initialConfig.smtpUser || "");
  const [smtpPass, setSmtpPass] = useState("");
  const hasSmtpPass = Boolean(initialConfig.hasSmtpPass);

  // Email Template Messages
  const [mailAcceptedMessage, setMailAcceptedMessage] = useState(
    initialConfig.mailAcceptedMessage || "Kabar baik! Lamaran magang Anda telah DISETUJUI (ACC) oleh instansi terkait. Silakan ikuti instruksi lebih lanjut di dashboard pendaftaran."
  );
  const [mailRejectedMessage, setMailRejectedMessage] = useState(
    initialConfig.mailRejectedMessage || "Terima kasih atas minat Anda. Berdasarkan seleksi berkas dari pihak instansi, lamaran magang Anda belum dapat diterima saat ini. Jangan berkecil hati dan tetap semangat!"
  );
  const [mailVerificationMessage, setMailVerificationMessage] = useState(
    initialConfig.mailVerificationMessage || "Terima kasih telah mendaftar di portal SIMAGANG. Selangkah lagi untuk menyelesaikan pendaftaran Anda. Silakan verifikasi alamat email Anda dengan mengklik tombol di bawah ini:"
  );
  const [mailResetPasswordMessage, setMailResetPasswordMessage] = useState(
    initialConfig.mailResetPasswordMessage || "Kami menerima permintaan untuk mereset kata sandi akun SIMAGANG Anda. Klik tombol di bawah ini untuk membuat kata sandi baru:"
  );
  const [mailTheme, setMailTheme] = useState<string>(initialConfig.mailTheme || "emerald");

  // Email Preview Modal State
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [previewType, setPreviewType] = useState<PreviewType>("accepted");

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
    formData.append("seoCanonicalUrl", seoCanonicalUrl);
    formData.append("seoAuthor", seoAuthor);
    formData.append("googleSiteVerification", googleSiteVerification);
    formData.append("bingSiteVerification", bingSiteVerification);
    formData.append("googleAnalyticsId", googleAnalyticsId);
    formData.append("googleTagManagerId", googleTagManagerId);
    formData.append("customHeadScripts", customHeadScripts);
    formData.append("smtpSenderName", smtpSenderName);
    formData.append("smtpHost", smtpHost);
    formData.append("smtpPort", smtpPort);
    formData.append("smtpUser", smtpUser);
    formData.append("smtpPass", smtpPass);
    formData.append("mailAcceptedMessage", mailAcceptedMessage);
    formData.append("mailRejectedMessage", mailRejectedMessage);
    formData.append("mailVerificationMessage", mailVerificationMessage);
    formData.append("mailResetPasswordMessage", mailResetPasswordMessage);
    formData.append("mailTheme", mailTheme);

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
      <div className="flex flex-wrap items-center justify-between gap-4 w-full mb-2">
        <div className="text-left flex-1 min-w-[260px]">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight flex items-center gap-2 text-foreground">
            <Settings className="h-5 w-5 sm:h-6 sm:w-6 text-indigo-500 shrink-0" /> 
            <span>Pengaturan Sistem</span>
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Kelola konfigurasi global aplikasi seperti pendaftaran, email, dan SEO.
          </p>
        </div>
      </div>

      {/* Floating Save Button */}
      <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 md:bottom-10 md:right-10 z-50 animate-in fade-in slide-in-from-bottom-10 duration-500">
        <Button 
          onClick={handleSubmit} 
          disabled={loading} 
          className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-xl shadow-indigo-500/40 shrink-0 px-5 py-4 sm:px-6 sm:py-6 rounded-full font-bold text-xs sm:text-base transition-all hover:scale-105 hover:shadow-indigo-500/50 active:scale-95"
        >
          {loading ? <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 mr-1.5 sm:mr-2 animate-spin" /> : <Save className="w-4 h-4 sm:w-5 sm:h-5 mr-1.5 sm:mr-2" />}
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
                    className={`relative inline-flex h-8 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-300 ease-in-out focus:outline-none shadow-inner ${
                      seoIndexingEnabled ? "bg-emerald-600" : "bg-slate-300 dark:bg-slate-700"
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-7 w-7 rounded-full bg-white shadow-md ring-0 transition-transform duration-300 ease-in-out ${
                        seoIndexingEnabled ? "translate-x-6" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>

                {/* Google Search Console & Webmaster Tools */}
                <div className="p-5 rounded-2xl border border-border/60 bg-muted/20 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Search className="w-5 h-5 text-indigo-500" />
                      <div>
                        <Label className="text-base font-bold">Verifikasi Mesin Pencari (Search Console & Bing)</Label>
                        <p className="text-xs text-muted-foreground">
                          Kunci verifikasi kepemilikan situs agar web cepat terindeks dan muncul di Google Search & Microsoft Bing.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <a
                        href="https://search.google.com/search-console"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1 font-semibold"
                      >
                        Google Console <ExternalLink className="w-3 h-3" />
                      </a>
                      <span className="text-muted-foreground/40">•</span>
                      <a
                        href="https://www.bing.com/webmasters"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1 font-semibold"
                      >
                        Bing Webmaster <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold">Google Site Verification Code</Label>
                      <Input 
                        value={googleSiteVerification}
                        onChange={e => setGoogleSiteVerification(e.target.value)}
                        placeholder="Contoh: google-site-verification=abc123xyz... atau kode acaknya" 
                        className="bg-background/50 font-mono text-sm"
                      />
                      <p className="text-[11px] text-muted-foreground">
                        Disisipkan ke dalam <code>&lt;meta name=&quot;google-site-verification&quot; ... /&gt;</code>.
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold">Bing Webmaster Verification Code</Label>
                      <Input 
                        value={bingSiteVerification}
                        onChange={e => setBingSiteVerification(e.target.value)}
                        placeholder="Contoh: msvalidate.01 kode acak Bing" 
                        className="bg-background/50 font-mono text-sm"
                      />
                      <p className="text-[11px] text-muted-foreground">
                        Disisipkan ke dalam <code>&lt;meta name=&quot;msvalidate.01&quot; ... /&gt;</code>.
                      </p>
                    </div>
                  </div>

                  <div className="pt-2 flex flex-wrap items-center gap-2 text-xs border-t border-border/40">
                    <span className="text-muted-foreground font-medium">Link Penting Mesin Pencari:</span>
                    <a
                      href="/sitemap.xml"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-emerald-600 dark:text-emerald-400 hover:underline font-mono inline-flex items-center gap-1 bg-emerald-500/10 px-2 py-0.5 rounded"
                    >
                      /sitemap.xml <ExternalLink className="w-3 h-3" />
                    </a>
                    <a
                      href="/robots.txt"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-emerald-600 dark:text-emerald-400 hover:underline font-mono inline-flex items-center gap-1 bg-emerald-500/10 px-2 py-0.5 rounded"
                    >
                      /robots.txt <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>

                {/* Google Tag Manager & Google Analytics */}
                <div className="p-5 rounded-2xl border border-border/60 bg-muted/20 space-y-4">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-emerald-500" />
                    <div>
                      <Label className="text-base font-bold">Google Tag Manager & Analytics</Label>
                      <p className="text-xs text-muted-foreground">
                        Integrasi pelacakan pengunjung, traffic, konversi, dan event web secara instan tanpa perlu utak-atik kodingan.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <Label className="text-xs font-semibold">Google Tag Manager ID (GTM)</Label>
                        {googleTagManagerId && (
                          <span className="text-[10px] bg-emerald-500/20 text-emerald-600 font-bold px-2 py-0.5 rounded-full">
                            Aktif
                          </span>
                        )}
                      </div>
                      <Input 
                        value={googleTagManagerId}
                        onChange={e => setGoogleTagManagerId(e.target.value)}
                        placeholder="GTM-XXXXXXX" 
                        className="bg-background/50 font-mono text-sm"
                      />
                      <p className="text-[11px] text-muted-foreground">
                        Jika diisi, tag script & noscript GTM otomatis terpasang. Kosongkan jika ingin dinonaktifkan.
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <Label className="text-xs font-semibold">Google Analytics 4 Measurement ID (GA4)</Label>
                        {googleAnalyticsId && (
                          <span className="text-[10px] bg-emerald-500/20 text-emerald-600 font-bold px-2 py-0.5 rounded-full">
                            Aktif
                          </span>
                        )}
                      </div>
                      <Input 
                        value={googleAnalyticsId}
                        onChange={e => setGoogleAnalyticsId(e.target.value)}
                        placeholder="G-XXXXXXXXXX" 
                        className="bg-background/50 font-mono text-sm"
                      />
                      <p className="text-[11px] text-muted-foreground">
                        Jika diisi, gtag.js otomatis melacak setiap kunjungan halaman peserta. Kosongkan jika ingin dinonaktifkan.
                      </p>
                    </div>
                  </div>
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
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                      <Label>Canonical URL (Domain Utama)</Label>
                      <Input 
                        value={seoCanonicalUrl}
                        onChange={e => setSeoCanonicalUrl(e.target.value)}
                        placeholder="https://simagang.marsx.id" 
                        className="bg-background/50 font-mono text-sm"
                      />
                      <p className="text-[11px] text-muted-foreground">Mencegah masalah duplikat konten (URL utama resmi situs).</p>
                    </div>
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

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                    <div className="space-y-2">
                      <Label>Author / Penerbit Konten</Label>
                      <Input 
                        value={seoAuthor}
                        onChange={e => setSeoAuthor(e.target.value)}
                        placeholder="Pemerintah Kabupaten Bekasi" 
                        className="bg-background/50"
                      />
                      <p className="text-xs text-muted-foreground">Nama instansi pengelola situs di meta author.</p>
                    </div>
                  </div>

                  <div className="space-y-2 pt-2">
                    <Label className="flex items-center gap-1.5">
                      <Code2 className="w-4 h-4 text-indigo-500" /> Custom Head Scripts (Pixel, Meta Tag Tambahan, atau Chat Widget)
                    </Label>
                    <Textarea 
                      value={customHeadScripts}
                      onChange={e => setCustomHeadScripts(e.target.value)}
                      placeholder="Masukkan script javascript kustom, Meta Pixel / TikTok Pixel, atau kode analitik lainnya..."
                      className="bg-background/50 font-mono text-xs resize-none h-24"
                    />
                    <p className="text-[11px] text-muted-foreground">
                      Kode ini disisipkan langsung ke dalam tag <code>&lt;head&gt;</code> di seluruh halaman tanpa perlu redeploy.
                    </p>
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
                    placeholder={hasSmtpPass ? "•••••••• (tersimpan — kosongkan jika tidak diubah)" : "••••••••••••"} 
                    className="bg-background/50 font-mono tracking-widest"
                  />
                  <p className="text-xs text-muted-foreground">
                    {hasSmtpPass
                      ? "Password SMTP terenkripsi & tersimpan aman. Kosongkan jika tidak ingin mengganti."
                      : "Gunakan App Password dari Google Account."}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Template Pesan Email Card */}
            <Card className="bg-card/50 border-border/50 shadow-sm rounded-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
              <CardHeader className="bg-muted/30 border-b border-border/50 p-6">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Mail className="w-5 h-5 text-emerald-500" /> Template & Desain Email Notifikasi
                </CardTitle>
                <CardDescription className="text-sm text-muted-foreground mt-1">
                  Kelola tema warna email, isi pesan, dan lihat pratinjau (preview) langsung tampilan email yang akan diterima peserta.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-6 space-y-8">
                {/* Tema Warna Email Picker */}
                <div className="p-5 rounded-2xl border border-border/60 bg-muted/20 space-y-3">
                  <div className="flex items-center gap-2">
                    <Palette className="w-5 h-5 text-indigo-500" />
                    <div>
                      <Label className="text-base font-bold">Pilih Tema & Skema Warna Email</Label>
                      <p className="text-xs text-muted-foreground">
                        Warna header gradient, tombol aksi, dan aksen email yang dikirim ke semua peserta.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 pt-2">
                    {Object.values(MAIL_THEMES).map((theme) => {
                      const isSelected = mailTheme === theme.id;
                      return (
                        <button
                          key={theme.id}
                          type="button"
                          onClick={() => setMailTheme(theme.id)}
                          className={`relative flex flex-col items-start p-3 rounded-xl border text-left transition-all ${
                            isSelected
                              ? "border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/30 ring-2 ring-indigo-500/30 shadow-sm"
                              : "border-border/60 hover:border-border hover:bg-muted/40"
                          }`}
                        >
                          <div className="flex items-center justify-between w-full mb-2">
                            <div 
                              className="w-6 h-6 rounded-full shadow-sm" 
                              style={{ background: theme.gradient }} 
                            />
                            {isSelected && (
                              <span className="w-4 h-4 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px]">
                                <Check className="w-3 h-3 stroke-[3]" />
                              </span>
                            )}
                          </div>
                          <span className="text-xs font-bold text-foreground truncate w-full">
                            {theme.name.split(" ")[0]}
                          </span>
                          <span className="text-[10px] text-muted-foreground truncate w-full">
                            {theme.name.replace(/^[^ ]+ /, "")}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 1. Status DITERIMA */}
                <div className="space-y-3 p-4 rounded-xl border border-emerald-500/20 bg-emerald-50/20 dark:bg-emerald-950/10">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Label className="font-bold text-sm text-emerald-600 dark:text-emerald-400">
                        Pesan Email: Lamaran Diterima (ACC Dinas)
                      </Label>
                      <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded">
                        Status DITERIMA
                      </span>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setPreviewType("accepted");
                        setPreviewModalOpen(true);
                      }}
                      className="h-8 gap-1.5 text-xs font-semibold border-emerald-500/30 hover:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                    >
                      <Eye className="w-3.5 h-3.5" /> Pratinjau Email
                    </Button>
                  </div>
                  <Textarea
                    value={mailAcceptedMessage}
                    onChange={e => setMailAcceptedMessage(e.target.value)}
                    placeholder="Contoh: Kabar baik! Lamaran magang Anda telah DISETUJUI (ACC) oleh instansi terkait. Silakan ikuti instruksi lebih lanjut di dashboard pendaftaran."
                    className="bg-background resize-none h-24"
                  />
                  <p className="text-xs text-muted-foreground">
                    Kalimat utama yang akan dibaca peserta saat membuka email bahwa lamaran mereka disetujui (ACC).
                  </p>
                </div>

                {/* 2. Status DITOLAK */}
                <div className="space-y-3 p-4 rounded-xl border border-red-500/20 bg-red-50/20 dark:bg-red-950/10">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Label className="font-bold text-sm text-red-600 dark:text-red-400">
                        Pesan Email: Lamaran Ditolak
                      </Label>
                      <span className="text-[10px] font-semibold text-red-700 dark:text-red-300 bg-red-500/10 border border-red-500/20 px-2 py-0.5 rounded">
                        Status DITOLAK
                      </span>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setPreviewType("rejected");
                        setPreviewModalOpen(true);
                      }}
                      className="h-8 gap-1.5 text-xs font-semibold border-red-500/30 hover:bg-red-500/10 text-red-600 dark:text-red-400"
                    >
                      <Eye className="w-3.5 h-3.5" /> Pratinjau Email
                    </Button>
                  </div>
                  <Textarea
                    value={mailRejectedMessage}
                    onChange={e => setMailRejectedMessage(e.target.value)}
                    placeholder="Contoh: Terima kasih atas minat Anda. Berdasarkan seleksi berkas dari pihak instansi, lamaran magang Anda belum dapat diterima saat ini. Jangan berkecil hati dan tetap semangat!"
                    className="bg-background resize-none h-24"
                  />
                  <p className="text-xs text-muted-foreground">
                    Kalimat yang dibaca peserta jika lamarannya ditolak oleh instansi.
                  </p>
                </div>

                {/* 3. Verifikasi Akun */}
                <div className="space-y-3 p-4 rounded-xl border border-blue-500/20 bg-blue-50/20 dark:bg-blue-950/10">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Label className="font-bold text-sm text-blue-600 dark:text-blue-400">
                        Pesan Email: Verifikasi Akun Baru
                      </Label>
                      <span className="text-[10px] font-semibold text-blue-700 dark:text-blue-300 bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 rounded">
                        Pendaftaran Baru
                      </span>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setPreviewType("verification");
                        setPreviewModalOpen(true);
                      }}
                      className="h-8 gap-1.5 text-xs font-semibold border-blue-500/30 hover:bg-blue-500/10 text-blue-600 dark:text-blue-400"
                    >
                      <Eye className="w-3.5 h-3.5" /> Pratinjau Email
                    </Button>
                  </div>
                  <Textarea
                    value={mailVerificationMessage}
                    onChange={e => setMailVerificationMessage(e.target.value)}
                    placeholder="Contoh: Terima kasih telah mendaftar di portal SIMAGANG. Selangkah lagi untuk menyelesaikan pendaftaran Anda. Silakan verifikasi alamat email Anda dengan mengklik tombol di bawah ini:"
                    className="bg-background resize-none h-24"
                  />
                  <p className="text-xs text-muted-foreground">
                    Pesan pengantar yang dikirim saat pengguna mendaftarkan akun baru.
                  </p>
                </div>

                {/* 4. Reset Kata Sandi */}
                <div className="space-y-3 p-4 rounded-xl border border-amber-500/20 bg-amber-50/20 dark:bg-amber-950/10">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Label className="font-bold text-sm text-amber-600 dark:text-amber-400">
                        Pesan Email: Reset Kata Sandi
                      </Label>
                      <span className="text-[10px] font-semibold text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded">
                        Lupa Password
                      </span>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setPreviewType("reset");
                        setPreviewModalOpen(true);
                      }}
                      className="h-8 gap-1.5 text-xs font-semibold border-amber-500/30 hover:bg-amber-500/10 text-amber-600 dark:text-amber-400"
                    >
                      <Eye className="w-3.5 h-3.5" /> Pratinjau Email
                    </Button>
                  </div>
                  <Textarea
                    value={mailResetPasswordMessage}
                    onChange={e => setMailResetPasswordMessage(e.target.value)}
                    placeholder="Contoh: Kami menerima permintaan untuk mereset kata sandi akun SIMAGANG Anda. Klik tombol di bawah ini untuk membuat kata sandi baru:"
                    className="bg-background resize-none h-24"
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

      {/* Modal Dialog Live Preview Email */}
      <Dialog open={previewModalOpen} onOpenChange={setPreviewModalOpen}>
        <DialogContent showCloseButton={false} className="max-w-2xl max-h-[92vh] overflow-y-auto p-0 rounded-3xl border border-border shadow-2xl bg-slate-100 dark:bg-slate-900">
          <div className="sticky top-0 z-20 bg-background/95 backdrop-blur-md border-b px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div 
                className="w-9 h-9 rounded-full flex items-center justify-center text-white shadow-sm shrink-0"
                style={{ background: MAIL_THEMES[mailTheme]?.gradient || MAIL_THEMES.emerald.gradient }}
              >
                <Mail className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <DialogTitle className="text-sm sm:text-base font-bold truncate">
                  Pratinjau: {previewType === "accepted" ? "Lamaran Diterima (ACC)" : previewType === "rejected" ? "Lamaran Ditolak" : previewType === "verification" ? "Verifikasi Akun Baru" : "Reset Kata Sandi"}
                </DialogTitle>
                <DialogDescription className="text-[11px] truncate">
                  Tema: <strong>{MAIL_THEMES[mailTheme]?.name}</strong>
                </DialogDescription>
              </div>
            </div>

            {/* Selector Tipe Preview Cepat di Modal (Desktop) */}
            <div className="hidden sm:flex items-center gap-1 bg-muted p-1 rounded-xl shrink-0">
              <button
                type="button"
                onClick={() => setPreviewType("accepted")}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all ${
                  previewType === "accepted" ? "bg-background text-emerald-600 shadow-sm" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                ACC
              </button>
              <button
                type="button"
                onClick={() => setPreviewType("rejected")}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all ${
                  previewType === "rejected" ? "bg-background text-red-600 shadow-sm" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Ditolak
              </button>
              <button
                type="button"
                onClick={() => setPreviewType("verification")}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all ${
                  previewType === "verification" ? "bg-background text-blue-600 shadow-sm" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Verifikasi
              </button>
              <button
                type="button"
                onClick={() => setPreviewType("reset")}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all ${
                  previewType === "reset" ? "bg-background text-amber-600 shadow-sm" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Reset PW
              </button>
            </div>

            {/* Tombol Tutup Eksplisit Header (Sangat mudah ditekan di HP) */}
            <button
              type="button"
              onClick={() => setPreviewModalOpen(false)}
              className="h-9 w-9 rounded-full bg-muted/80 hover:bg-muted text-muted-foreground hover:text-foreground flex items-center justify-center shrink-0 transition-colors cursor-pointer border border-border/40"
              title="Tutup Pratinjau"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Email Container Canvas */}
          <div className="p-4 sm:p-6 flex justify-center">
            <div className="w-full max-w-[560px] bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200 text-slate-800 font-sans">
              
              {/* Header Gradient */}
              <div 
                className="p-8 text-center"
                style={{ 
                  background: previewType === "rejected" 
                    ? "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)" 
                    : (MAIL_THEMES[mailTheme]?.gradient || MAIL_THEMES.emerald.gradient) 
                }}
              >
                {appLogo ? (
                  <img 
                    src={appLogo} 
                    alt="Logo" 
                    className="w-14 h-14 object-contain mx-auto mb-3 bg-white p-2 rounded-2xl shadow-md" 
                  />
                ) : (
                  <div className="w-14 h-14 rounded-2xl bg-white mx-auto mb-3 flex items-center justify-center shadow-md">
                    <span 
                      className="font-extrabold text-2xl" 
                      style={{ color: previewType === "rejected" ? "#dc2626" : (MAIL_THEMES[mailTheme]?.primary || "#10b981") }}
                    >
                      {appName.charAt(0) || "S"}
                    </span>
                  </div>
                )}
                <h1 className="text-white text-2xl font-black tracking-tight m-0">{appName}</h1>
                <p 
                  className="text-xs uppercase font-semibold tracking-wider mt-1 m-0"
                  style={{ color: previewType === "rejected" ? "#fee2e2" : (MAIL_THEMES[mailTheme]?.subtextColor || "#d1fae5") }}
                >
                  {previewType === "accepted" 
                    ? "Selamat! Lamaran Diterima (ACC)" 
                    : previewType === "rejected" 
                    ? "Pemberitahuan Status Lamaran" 
                    : previewType === "verification" 
                    ? "Verifikasi Alamat Email Anda" 
                    : "Atur Ulang Kata Sandi Akun"}
                </p>
              </div>

              {/* Body Content */}
              <div className="p-8 space-y-6">
                <div>
                  <p className="text-base font-semibold text-slate-900 m-0">
                    Halo <strong>Ahmad Fadilah</strong>,
                  </p>
                  <p className="text-sm text-slate-600 leading-relaxed mt-2.5 whitespace-pre-line m-0">
                    {previewType === "accepted" && (mailAcceptedMessage || "Kabar baik! Lamaran magang Anda telah DISETUJUI (ACC) oleh instansi terkait. Silakan ikuti instruksi lebih lanjut di dashboard pendaftaran.")}
                    {previewType === "rejected" && (mailRejectedMessage || "Terima kasih atas minat Anda. Berdasarkan seleksi berkas dari pihak instansi, lamaran magang Anda belum dapat diterima saat ini. Jangan berkecil hati dan tetap semangat!")}
                    {previewType === "verification" && (mailVerificationMessage || "Terima kasih telah mendaftar di portal SIMAGANG. Selangkah lagi untuk menyelesaikan pendaftaran Anda. Silakan verifikasi alamat email Anda dengan mengklik tombol di bawah ini:")}
                    {previewType === "reset" && (mailResetPasswordMessage || "Kami menerima permintaan untuk mereset kata sandi akun SIMAGANG Anda. Klik tombol di bawah ini untuk membuat kata sandi baru:")}
                  </p>
                </div>

                {/* Detail Card Khusus Lamaran (ACC / Ditolak) */}
                {(previewType === "accepted" || previewType === "rejected") && (
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs space-y-2">
                    <div className="flex justify-between py-1 border-b border-slate-200/60">
                      <span className="text-slate-500">Posisi Lowongan:</span>
                      <strong className="text-slate-900">Staff Analis Sistem Informasi</strong>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-200/60">
                      <span className="text-slate-500">Instansi / Dinas:</span>
                      <strong className="text-slate-900">Diskominfosantik Kab. Bekasi</strong>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-200/60">
                      <span className="text-slate-500">Status Terkini:</span>
                      <span 
                        className="px-2.5 py-0.5 rounded-full text-[10px] font-bold text-white shadow-sm"
                        style={{ background: previewType === "accepted" ? (MAIL_THEMES[mailTheme]?.primary || "#10b981") : "#ef4444" }}
                      >
                        {previewType === "accepted" ? "DITERIMA" : "DITOLAK"}
                      </span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className="text-slate-500">Periode Magang:</span>
                      <strong className="text-slate-900">01 November 2026 s/d 31 Januari 2027</strong>
                    </div>
                  </div>
                )}

                {/* Tombol Call To Action Utama */}
                <div className="text-center py-2">
                  <a
                    href="#preview"
                    onClick={(e) => e.preventDefault()}
                    className="inline-block px-7 py-3 rounded-xl text-white font-bold text-sm shadow-md transition-transform"
                    style={{
                      background: previewType === "rejected" 
                        ? "#dc2626" 
                        : (MAIL_THEMES[mailTheme]?.primary || "#10b981")
                    }}
                  >
                    {previewType === "accepted" 
                      ? "Buka Portal SIMAGANG" 
                      : previewType === "rejected" 
                      ? "Lihat Lowongan Lainnya" 
                      : previewType === "verification" 
                      ? "Verifikasi Email Sekarang" 
                      : "Reset Kata Sandi Sekarang"}
                  </a>
                </div>

                {/* Subtext Link Salin Tautan (Khusus Verifikasi & Reset) */}
                {(previewType === "verification" || previewType === "reset") && (
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-[11px] text-slate-500">
                    Jika tombol di atas tidak dapat diklik, salin dan buka tautan berikut:<br />
                    <span 
                      className="font-mono break-all mt-1 block"
                      style={{ color: MAIL_THEMES[mailTheme]?.primary || "#10b981" }}
                    >
                      https://simagang.marsx.id/{previewType === "verification" ? "api/verify?token=abc123xyz789..." : "reset-password?token=token123xyz..."}
                    </span>
                  </div>
                )}

                {/* Footer Info */}
                <div className="pt-4 border-t border-slate-100 text-center">
                  <p className="text-[11px] text-slate-400 m-0">
                    &copy; 2026 {smtpSenderName || appName}. Hak Cipta Dilindungi.<br />
                    Pemerintah Kabupaten Bekasi
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Footer Modal dengan Tombol Tutup Prominen */}
          <div className="sticky bottom-0 z-20 bg-background/95 backdrop-blur-md border-t px-4 py-3 flex items-center justify-between gap-3">
            <div className="flex sm:hidden items-center gap-1 overflow-x-auto text-[11px] no-scrollbar">
              <button
                type="button"
                onClick={() => setPreviewType("accepted")}
                className={`px-2.5 py-1 font-semibold rounded-lg transition-all ${previewType === "accepted" ? "bg-emerald-500 text-white shadow-xs" : "text-muted-foreground bg-muted/60"}`}
              >
                ACC
              </button>
              <button
                type="button"
                onClick={() => setPreviewType("rejected")}
                className={`px-2.5 py-1 font-semibold rounded-lg transition-all ${previewType === "rejected" ? "bg-red-500 text-white shadow-xs" : "text-muted-foreground bg-muted/60"}`}
              >
                Ditolak
              </button>
              <button
                type="button"
                onClick={() => setPreviewType("verification")}
                className={`px-2.5 py-1 font-semibold rounded-lg transition-all ${previewType === "verification" ? "bg-blue-500 text-white shadow-xs" : "text-muted-foreground bg-muted/60"}`}
              >
                Verif
              </button>
              <button
                type="button"
                onClick={() => setPreviewType("reset")}
                className={`px-2.5 py-1 font-semibold rounded-lg transition-all ${previewType === "reset" ? "bg-amber-500 text-white shadow-xs" : "text-muted-foreground bg-muted/60"}`}
              >
                Reset
              </button>
            </div>
            <Button
              type="button"
              onClick={() => setPreviewModalOpen(false)}
              className="ml-auto bg-foreground text-background hover:bg-foreground/90 rounded-xl px-5 h-9 text-xs font-bold shadow-sm"
            >
              Tutup Pratinjau
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
