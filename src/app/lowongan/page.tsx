import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Building2, ArrowLeft, Sparkles } from "lucide-react";
import prisma from "@/lib/prisma";
import PublicLowonganExplorer from "@/components/public-lowongan-explorer";

export default async function LowonganPublicPage() {
  const lowonganList = await prisma.lowongan.findMany({
    where: { isOpen: true },
    include: { 
      dinas: true,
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

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-emerald-500 selection:text-white font-sans flex flex-col transition-colors duration-300">
      {/* Background Subtle Gradient Glow */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-blue-600/15 rounded-full blur-[128px]"></div>
        <div className="absolute top-1/2 -right-40 w-96 h-96 bg-emerald-600/15 rounded-full blur-[128px]"></div>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-background/80 border-b border-border/60 px-4 lg:px-8 h-20 flex items-center justify-between">
        <Link className="flex items-center gap-3 font-bold text-2xl tracking-tight text-foreground group" href="/">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-blue-600 flex items-center justify-center shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-transform duration-300">
            <Building2 className="h-6 w-6 text-white" />
          </div>
          <div className="flex flex-col">
            <span className="leading-none text-xl font-black bg-gradient-to-r from-foreground via-foreground/80 to-foreground/60 bg-clip-text text-transparent">
              SIMAGANG
            </span>
            <span className="text-[10px] text-emerald-500 font-semibold tracking-widest uppercase">Kabupaten Bekasi</span>
          </div>
        </Link>

        <nav className="flex items-center gap-4 sm:gap-6">
          <Link href="/">
            <Button variant="ghost" className="text-muted-foreground hover:text-foreground hover:bg-muted/60 rounded-xl gap-2 text-xs">
              <ArrowLeft className="h-4 w-4" /> Beranda
            </Button>
          </Link>
          <Link href="/login">
            <Button className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-medium shadow-lg shadow-emerald-500/25 rounded-xl px-5 py-2 text-xs">
              Login Portal
            </Button>
          </Link>
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 z-10 py-12 px-4 md:px-6">
        <div className="container mx-auto max-w-6xl space-y-8">
          {/* Header Banner */}
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-card border border-border text-xs font-semibold text-emerald-500 shadow-sm">
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              <span>Eksplorasi Tanpa Batas</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-black text-foreground tracking-tight">
              Lowongan Magang Pemkab Bekasi
            </h1>
            <p className="text-muted-foreground text-base">
              Temukan posisi magang resmi dari berbagai instansi dan Dinas Pemerintah Kabupaten Bekasi tanpa perlu mendaftar terlebih dahulu.
            </p>
          </div>

          {/* Interactive Explorer */}
          <PublicLowonganExplorer items={lowonganList} />
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-background border-t border-border py-8 px-4 text-center text-xs text-muted-foreground z-10">
        © 2026 Pemerintah Kabupaten Bekasi. Hak Cipta Dilindungi.
      </footer>
    </div>
  );
}
