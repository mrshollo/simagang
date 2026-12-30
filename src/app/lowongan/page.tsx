import Link from "next/link";
import { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { 
  Building2, 
  ArrowLeft, 
  Sparkles, 
  Briefcase, 
  Users, 
  ShieldCheck, 
  LogIn, 
  CheckCircle2,
  TrendingUp,
  Compass
} from "lucide-react";
import prisma from "@/lib/prisma";
import PublicLowonganExplorer from "@/components/public-lowongan-explorer";
import { ThemeToggle } from "@/components/theme-toggle";
import { getSystemConfig } from "@/app/actions/settings";

export async function generateMetadata(): Promise<Metadata> {
  const config = (await getSystemConfig()) as any;
  const appName = config?.appName || "SIMAGANG";
  return {
    title: `Eksplorasi Lowongan Magang - ${appName} Kabupaten Bekasi`,
    description: "Temukan lowongan magang resmi dari berbagai Dinas dan Instansi Pemerintah Kabupaten Bekasi secara terbuka, transparan, dan tanpa dipungut biaya.",
    alternates: {
      canonical: "/lowongan",
    },
    openGraph: {
      title: `Lowongan Magang Resmi - ${appName} Kabupaten Bekasi`,
      description: "Jelajahi puluhan posisi magang resmi di lingkungan Pemerintah Kabupaten Bekasi.",
    }
  };
}

export default async function LowonganPublicPage() {
  const config = await getSystemConfig();

  const lowonganList = await prisma.lowongan.findMany({
    where: { isOpen: true },
    include: { 
      dinas: {
        select: {
          id: true,
          namaDinas: true,
          logo: true,
          kodeInstansi: true,
          deskripsi: true,
        }
      },
      _count: {
        select: {
          pendaftaran: {
            where: {
              status: "DITERIMA"
            }
          }
        }
      }
    },
    orderBy: { createdAt: "desc" }
  });

  // Calculate live statistics
  const totalPositions = lowonganList.length;
  const totalQuota = lowonganList.reduce((acc, curr) => acc + curr.kuota, 0);
  const totalAccepted = lowonganList.reduce((acc, curr) => acc + (curr._count?.pendaftaran || 0), 0);
  const totalSlotsLeft = Math.max(0, totalQuota - totalAccepted);
  const uniqueDinasCount = new Set(lowonganList.map((l) => l.dinas.namaDinas)).size;

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-emerald-500 selection:text-white font-sans flex flex-col transition-colors duration-300 relative overflow-x-hidden">
      {/* Super Dynamic & Lively Ambient Glow Backdrop */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute -top-24 -left-20 w-[45vw] h-[45vw] max-w-[600px] max-h-[600px] bg-emerald-500/15 dark:bg-emerald-500/20 rounded-full blur-[130px] animate-pulse duration-[6000ms]"></div>
        <div className="absolute top-1/3 -right-24 w-[40vw] h-[40vw] max-w-[550px] max-h-[550px] bg-cyan-500/15 dark:bg-cyan-600/15 rounded-full blur-[140px] animate-pulse duration-[7000ms] delay-1000"></div>
        <div className="absolute bottom-10 left-1/4 w-[35vw] h-[35vw] max-w-[450px] max-h-[450px] bg-teal-500/10 dark:bg-teal-500/15 rounded-full blur-[120px] animate-pulse duration-[5000ms] delay-500"></div>
        
        {/* Subtle geometric dot pattern */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-foreground/[0.03] via-transparent to-transparent"></div>
      </div>

      {/* Modern Glassmorphic Header */}
      <header className="sticky top-0 z-50 backdrop-blur-2xl bg-background/80 border-b border-border/50 px-4 lg:px-8 h-20 flex items-center justify-between transition-all">
        {/* Brand Logo & Name */}
        <Link className="flex items-center gap-3 font-bold tracking-tight text-foreground group" href="/">
          {config.appLogo ? (
            <div className="h-10 w-10 flex items-center justify-center shrink-0">
              <img 
                src={config.appLogo} 
                alt="Logo" 
                width={34}
                height={40}
                className="max-h-full max-w-full object-contain drop-shadow-md group-hover:scale-105 transition-transform duration-300" 
              />
            </div>
          ) : (
            <div className="h-10 w-10 rounded-2xl bg-gradient-to-tr from-emerald-500 via-teal-500 to-cyan-600 flex items-center justify-center shadow-lg shadow-emerald-500/25 group-hover:scale-105 group-hover:rotate-1 transition-all duration-300">
              <Building2 className="h-5 w-5 text-white" />
            </div>
          )}
          <div className="flex flex-col">
            <span className="leading-none text-xl font-black bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 dark:from-emerald-400 dark:via-teal-300 dark:to-cyan-400 bg-clip-text text-transparent">
              {config.appName || "SIMAGANG"}
            </span>
            <span className="text-[10px] text-muted-foreground font-bold tracking-widest uppercase mt-0.5">
              {config.appSubTitle || "Kabupaten Bekasi"}
            </span>
          </div>
        </Link>

        {/* Header Nav Actions */}
        <nav aria-label="Navigasi halaman lowongan" className="flex items-center gap-2 sm:gap-3">
          <Link href="/" aria-label="Kembali ke beranda">
            <Button variant="ghost" aria-label="Kembali ke beranda" className="text-muted-foreground hover:text-foreground hover:bg-muted/70 rounded-xl gap-2 text-xs font-bold px-3.5 h-9">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Beranda</span>
              <span className="sm:hidden sr-only">Beranda</span>
            </Button>
          </Link>

          <ThemeToggle />

          <Link href="/register" className="hidden sm:block">
            <Button variant="ghost" className="text-muted-foreground hover:text-foreground hover:bg-emerald-500/10 rounded-xl text-xs font-bold px-3.5 h-9 transition-colors">
              Daftar
            </Button>
          </Link>

          <Link href="/login">
            <Button className="bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-600 hover:from-emerald-600 hover:via-teal-600 hover:to-cyan-700 text-white font-bold shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 rounded-xl px-4 sm:px-5 h-9 text-xs transition-all hover:scale-105 gap-2 border border-emerald-400/30">
              <LogIn className="h-3.5 w-3.5" />
              <span>Login</span>
            </Button>
          </Link>
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 z-10 py-5 sm:py-8 md:py-12 px-3 sm:px-4 md:px-6">
        <div className="container mx-auto max-w-6xl space-y-5 sm:space-y-8">
          
          {/* Streamlined Hero Banner Section */}
          <div className="text-center max-w-3xl mx-auto space-y-3 sm:space-y-4">
            {/* Top Pill Badge */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-card/90 border border-emerald-500/30 text-[11px] sm:text-xs font-bold text-emerald-700 dark:text-emerald-400 shadow-sm backdrop-blur-md">
              <Compass className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-emerald-500 animate-spin" style={{ animationDuration: '8s' }} />
              <span>Eksplorasi Magang Resmi Pemkab Bekasi</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-2xl sm:text-4xl md:text-5xl font-black text-foreground tracking-tight leading-tight">
              Temukan Lowongan Magang di{" "}
              <span className="bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-500 bg-clip-text text-transparent">
                Pemkab Bekasi
              </span>
            </h1>

            {/* Subtitle Description */}
            <p className="text-muted-foreground text-xs sm:text-sm md:text-base max-w-xl mx-auto leading-relaxed line-clamp-2 sm:line-clamp-none">
              Jelajahi posisi magang resmi dari seluruh Dinas dan Instansi Pemerintah Kabupaten Bekasi secara transparan, terbuka, dan 100% bebas biaya pendaftaran.
            </p>

            {/* Compact Ribbon for Mobile */}
            <div className="flex sm:hidden items-center justify-center gap-2 text-xs font-semibold text-muted-foreground py-1.5 px-3 rounded-2xl bg-card/80 border border-border/70 mx-auto w-fit shadow-sm">
              <span className="font-black flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                <Briefcase className="w-3.5 h-3.5" aria-hidden="true" /> {totalPositions} Posisi
              </span>
              <span className="text-border">•</span>
              <span className="font-black flex items-center gap-1 text-teal-700 dark:text-teal-400">
                <Users className="w-3.5 h-3.5" aria-hidden="true" /> {totalSlotsLeft} Slot
              </span>
              <span className="text-border">•</span>
              <span className="font-black flex items-center gap-1 text-blue-700 dark:text-blue-400">
                <Building2 className="w-3.5 h-3.5" aria-hidden="true" /> {uniqueDinasCount} Dinas
              </span>
            </div>

            {/* Desktop Live Stats Metric Pills */}
            <div className="hidden sm:grid sm:grid-cols-4 gap-3 max-w-3xl mx-auto pt-1">
              {/* Stat 1 */}
              <div className="bg-card/75 backdrop-blur-xl border border-border/70 rounded-2xl p-3 text-center shadow-sm hover:border-emerald-500/40 transition-colors">
                <div className="flex items-center justify-center gap-1.5 text-emerald-500 mb-0.5">
                  <Briefcase className="h-4 w-4" />
                  <span className="text-lg font-black text-foreground">{totalPositions}</span>
                </div>
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide">Posisi Magang</p>
              </div>

              {/* Stat 2 */}
              <div className="bg-card/75 backdrop-blur-xl border border-border/70 rounded-2xl p-3 text-center shadow-sm hover:border-emerald-500/40 transition-colors">
                <div className="flex items-center justify-center gap-1.5 text-blue-500 mb-0.5">
                  <Building2 className="h-4 w-4" />
                  <span className="text-lg font-black text-foreground">{uniqueDinasCount}</span>
                </div>
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide">Dinas & Badan</p>
              </div>

              {/* Stat 3 */}
              <div className="bg-card/75 backdrop-blur-xl border border-border/70 rounded-2xl p-3 text-center shadow-sm hover:border-emerald-500/40 transition-colors">
                <div className="flex items-center justify-center gap-1.5 text-teal-500 mb-0.5">
                  <Users className="h-4 w-4" />
                  <span className="text-lg font-black text-foreground">{totalSlotsLeft}</span>
                </div>
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide">Slot Kuota Tersedia</p>
              </div>

              {/* Stat 4 */}
              <div className="bg-card/75 backdrop-blur-xl border border-border/70 rounded-2xl p-3 text-center shadow-sm hover:border-emerald-500/40 transition-colors">
                <div className="flex items-center justify-center gap-1.5 text-amber-500 mb-0.5">
                  <ShieldCheck className="h-4 w-4 text-emerald-500" />
                  <span className="text-lg font-black text-foreground">100%</span>
                </div>
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide">Gratis & Resmi</p>
              </div>
            </div>
          </div>

          {/* Interactive Search, Filter & Vacancy Explorer */}
          <PublicLowonganExplorer items={lowonganList} />
        </div>
      </main>

      {/* Modern Footer with Support Information */}
      <footer className="bg-card/60 backdrop-blur-xl border-t border-border/60 py-6 px-4 text-center text-xs text-muted-foreground z-10 space-y-3">
        {(config?.contactEmail || config?.contactPhone) && (
          <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-medium text-muted-foreground">
            <span className="hidden sm:inline-block opacity-75">Pusat Bantuan:</span>
            {config?.contactEmail && (
              <a href={`mailto:${config.contactEmail}`} className="flex items-center gap-1.5 hover:text-emerald-500 transition-colors">
                <span>{config.contactEmail}</span>
              </a>
            )}
            {config?.contactPhone && (
              <a 
                href={`https://wa.me/${config.contactPhone.replace(/[^0-9]/g, '')}`} 
                target="_blank" 
                rel="noreferrer" 
                className="flex items-center gap-1.5 hover:text-emerald-500 transition-colors"
              >
                <span>{config.contactPhone} (WhatsApp)</span>
              </a>
            )}
          </div>
        )}
        <p className="font-semibold text-foreground/80">
          {config.footerText || "© 2026 Pemerintah Kabupaten Bekasi. Hak Cipta Dilindungi."}
        </p>
      </footer>
    </div>
  );
}
