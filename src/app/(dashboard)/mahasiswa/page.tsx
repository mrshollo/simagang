import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Briefcase, GraduationCap, Search, CheckCircle2, Clock, Sparkles, ChevronRight, FileText, Activity } from "lucide-react";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default async function MahasiswaDashboard() {
  const session = await getServerSession(authOptions);
  
  const pendaftaran = await prisma.pendaftaran.findMany({
    where: { userId: session?.user.id },
    include: { 
      lowongan: { include: { dinas: true } },
      user: { select: { statusMagang: true } }
    },
    orderBy: { createdAt: "desc" }
  });

  const totalLamaran = pendaftaran.length;
  const diterimaCount = pendaftaran.filter(p => p.status === 'DITERIMA').length;
  const pendingCount = pendaftaran.filter(p => p.status === 'PENDING' || p.status === 'REVIEW').length;
  
  // Ambil nama panggilan (kata pertama)
  const firstName = session?.user.name?.split(" ")[0] || "Peserta";

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-10">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 text-white shadow-xl p-6 lg:p-8">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-white/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-80 h-80 rounded-full bg-teal-400/20 blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl text-center lg:text-left mx-auto lg:mx-0">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 backdrop-blur-md text-[11px] sm:text-xs font-medium mb-1">
              <Sparkles className="w-3 h-3 text-emerald-300" />
              <span>Portal Magang Kab. Bekasi</span>
            </div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight leading-tight">
              Selamat Datang, <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-200 to-teal-200">{firstName}!</span> 👋
            </h1>
            <p className="text-emerald-50 text-sm md:text-base max-w-xl leading-relaxed mx-auto lg:mx-0">
              Pantau status seleksi berkas magang Anda secara realtime dan temukan peluang emas untuk mengembangkan karirmu di Instansi Pemerintahan.
            </p>
            <div className="pt-2 flex flex-wrap gap-3 justify-center lg:justify-start">
              <Link href="/mahasiswa/lowongan">
                <Button className="bg-white text-emerald-900 hover:bg-emerald-50 font-bold rounded-xl px-5 h-10 text-xs sm:text-sm shadow-md transition-all hover:-translate-y-0.5">
                  <Search className="h-4 w-4 mr-1.5" /> Cari Lowongan
                </Button>
              </Link>
              <Link href="/mahasiswa/pendaftaran">
                <Button variant="outline" className="bg-transparent border-white/30 text-white hover:bg-white/10 hover:text-white font-medium rounded-xl px-5 h-10 text-xs sm:text-sm transition-all">
                  Lihat Status
                </Button>
              </Link>
            </div>
          </div>
          
          <div className="hidden lg:flex shrink-0">
            <div className="relative w-48 h-48">
              <div className="absolute inset-0 bg-gradient-to-tr from-emerald-400 to-teal-300 rounded-[2rem] rotate-6 opacity-50 blur-lg animate-pulse" />
              <div className="absolute inset-0 bg-gradient-to-tr from-emerald-400 to-teal-300 rounded-[2rem] -rotate-6 shadow-2xl flex items-center justify-center border border-white/20 backdrop-blur-sm">
                <GraduationCap className="w-24 h-24 text-white drop-shadow-md" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stat Grid */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card className="bg-card/50 border-border/40 backdrop-blur-xl rounded-2xl overflow-hidden hover:shadow-lg transition-all hover:bg-card group cursor-default">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Total Lamaran</CardTitle>
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-blue-500/10 to-indigo-500/10 border border-blue-500/20 flex items-center justify-center text-blue-500 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
              <Briefcase className="h-6 w-6" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-black text-foreground tracking-tight">{totalLamaran}</div>
            <p className="text-sm text-muted-foreground mt-2 font-medium flex items-center gap-1.5">
              <Activity className="w-4 h-4" /> Posisi Yang Pernah Dilamar
            </p>
          </CardContent>
          <div className="h-1 w-full bg-gradient-to-r from-blue-500 to-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity" />
        </Card>

        <Card className="bg-card/50 border-border/40 backdrop-blur-xl rounded-2xl overflow-hidden hover:shadow-lg transition-all hover:bg-card group cursor-default">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Dalam Proses</CardTitle>
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-amber-500/10 to-orange-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-300">
              <Clock className="h-6 w-6" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-black text-foreground tracking-tight">{pendingCount}</div>
            <p className="text-sm text-amber-700 dark:text-amber-400 mt-2 font-medium flex items-center gap-1.5">
              <Activity className="w-4 h-4" /> Sedang Ditinjau Instansi
            </p>
          </CardContent>
          <div className="h-1 w-full bg-gradient-to-r from-amber-500 to-orange-500 opacity-0 group-hover:opacity-100 transition-opacity" />
        </Card>

        <Card className="bg-card/50 border-border/40 backdrop-blur-xl rounded-2xl overflow-hidden hover:shadow-lg transition-all hover:bg-card group cursor-default">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Diterima</CardTitle>
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-500 group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300">
              <CheckCircle2 className="h-6 w-6" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-black text-emerald-700 dark:text-emerald-400 tracking-tight">{diterimaCount}</div>
            <p className="text-sm text-emerald-700 dark:text-emerald-400 mt-2 font-medium flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" /> Lamaran Disetujui
            </p>
          </CardContent>
          <div className="h-1 w-full bg-gradient-to-r from-emerald-500 to-teal-500 opacity-0 group-hover:opacity-100 transition-opacity" />
        </Card>
      </div>

      {/* Applications List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2.5">
            <FileText className="h-5 w-5 text-emerald-500" /> Riwayat Lamaran Terbaru
          </h2>
          <Link href="/mahasiswa/pendaftaran" className="text-sm font-medium text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 hover:underline flex items-center">
            Lihat Semua <ChevronRight className="w-4 h-4 ml-0.5" />
          </Link>
        </div>

        {pendaftaran.length === 0 ? (
          <Card className="bg-card/30 border-border/40 border-dashed shadow-none rounded-3xl overflow-hidden">
            <CardContent className="p-12 flex flex-col items-center justify-center text-center">
              <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-4">
                <FileText className="h-8 w-8 text-muted-foreground/40" />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-2">Belum Ada Lamaran</h3>
              <p className="text-sm text-muted-foreground max-w-sm mb-6">
                Anda belum mengajukan pendaftaran magang di posisi apapun. Mulai cari lowongan yang sesuai dengan minat Anda!
              </p>
              <Link href="/mahasiswa/lowongan">
                <Button className="bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl shadow-md">
                  Jelajahi Lowongan
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {pendaftaran.slice(0, 4).map((p) => (
              <div key={p.id} className="relative p-6 rounded-3xl bg-card border border-border/50 shadow-sm hover:shadow-md hover:border-emerald-500/30 transition-all duration-300 group flex flex-col justify-between overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-emerald-500/5 to-transparent rounded-bl-full pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity" />
                
                <div className="relative z-10">
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <h3 className="text-lg font-bold text-foreground leading-tight line-clamp-2 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                      {p.lowongan.posisi}
                    </h3>
                    <span className={`shrink-0 border font-bold uppercase tracking-widest text-[10px] rounded-full px-2.5 py-1 ${
                      p.status === 'PENDING' ? 'bg-amber-500/10 text-amber-800 dark:text-amber-400 border-amber-500/20' :
                      p.status === 'REVIEW' ? 'bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20' :
                      p.user.statusMagang === 'SELESAI_MAGANG' ? 'bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/20' :
                      p.status === 'DITERIMA' ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20' :
                      p.status === 'DIBATALKAN' || p.status === 'DIPINDAHKAN' ? 'bg-gray-500/10 text-gray-700 dark:text-gray-300 border-gray-500/20' :
                      'bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20'
                    }`}>
                      {p.user.statusMagang === 'SELESAI_MAGANG' ? 'SELESAI' : p.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground font-medium bg-muted/50 w-fit px-2.5 py-1.5 rounded-lg">
                    <div className="w-5 h-5 rounded-md bg-emerald-500/20 flex items-center justify-center shrink-0">
                      <Briefcase className="w-3 h-3 text-emerald-600" />
                    </div>
                    <span className="line-clamp-1">{p.lowongan.dinas.namaDinas}</span>
                  </div>
                </div>
                
                <div className="relative z-10 mt-6 pt-4 border-t border-border/50 flex items-center justify-between text-[11px] font-semibold text-muted-foreground uppercase tracking-widest">
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-emerald-500" /> 
                    <span>Dikirim: {new Date(p.createdAt).toLocaleDateString("id-ID", { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                  </div>
                  <Link href="/mahasiswa/pendaftaran" aria-label={`Lihat detail lamaran ${p.lowongan.posisi}`} className="opacity-0 group-hover:opacity-100 focus:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all text-emerald-700 dark:text-emerald-400">
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
