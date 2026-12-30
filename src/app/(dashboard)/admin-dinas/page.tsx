import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Briefcase, FileText, UserCheck, Plus, Sparkles, Activity, ChevronRight, Clock, ShieldCheck, CheckCircle2, XCircle, GraduationCap } from "lucide-react";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default async function AdminDinasDashboard() {
  const session = await getServerSession(authOptions);
  
  if (!session || !["ADMIN_DINAS", "ADMIN_KESBANGPOL"].includes(session.user.role)) {
    redirect("/login");
  }

  const dinas = await prisma.dinas.findUnique({
    where: { id: session.user.dinasId as string }
  });

  const lowonganCount = await prisma.lowongan.count({
    where: { dinasId: session.user.dinasId as string }
  });

  const pendaftaran = await prisma.pendaftaran.findMany({
    where: { lowongan: { dinasId: session.user.dinasId as string } },
    include: { user: true, lowongan: true },
    take: 5,
    orderBy: { createdAt: "desc" }
  });

  const [pendaftarCount, pesertaAktifCount] = await Promise.all([
    prisma.pendaftaran.count({
      where: { lowongan: { dinasId: session.user.dinasId as string } }
    }),
    prisma.pendaftaran.count({
      where: { lowongan: { dinasId: session.user.dinasId as string }, status: "DITERIMA" }
    })
  ]);

  let totalPending = 0;
  let totalDisetujui = 0;
  let totalDitolak = 0;
  let totalReview = 0;

  if (session.user.role === "ADMIN_KESBANGPOL") {
    const stats = await prisma.perizinanKesbangpol.groupBy({
      by: ['status'],
      _count: true,
    });
    totalPending = stats.find(s => s.status === "PENDING")?._count || 0;
    totalDisetujui = stats.find(s => s.status === "DISETUJUI")?._count || 0;
    totalDitolak = stats.find(s => s.status === "DITOLAK")?._count || 0;
    totalReview = stats.find(s => s.status === "REVIEW")?._count || 0;
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-10">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-900 via-slate-800 to-indigo-950 text-white shadow-xl p-6 lg:p-8">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-white/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-80 h-80 rounded-full bg-blue-400/20 blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="space-y-3 max-w-3xl text-center lg:text-left mx-auto lg:mx-0">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 backdrop-blur-md text-[11px] sm:text-xs font-medium mb-1">
              <Sparkles className="w-3 h-3 text-blue-300" />
              <span>Sistem Informasi Magang</span>
            </div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight leading-tight">
              Dashboard <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-200 to-indigo-200">{dinas?.namaDinas || "Admin Dinas"}</span> 🏢
            </h1>
            <p className="text-indigo-50 text-sm md:text-base max-w-2xl leading-relaxed mx-auto lg:mx-0">
              Kelola posisi lowongan magang, seleksi berkas pendaftar, dan pantau aktivitas peserta magang secara real-time di instansi Anda.
            </p>
            <div className="pt-2 flex flex-wrap gap-3 justify-center lg:justify-start">
              <Link href="/admin-dinas/lowongan">
                <Button className="bg-white text-indigo-900 hover:bg-indigo-50 font-bold rounded-xl px-5 h-10 text-xs sm:text-sm shadow-md transition-all hover:-translate-y-0.5">
                  <Plus className="h-4 w-4 mr-1.5" /> Buat Lowongan
                </Button>
              </Link>
              <Link href="/admin-dinas/pendaftaran">
                <Button variant="outline" className="bg-transparent border-white/30 text-white hover:bg-white/10 hover:text-white font-medium rounded-xl px-5 h-10 text-xs sm:text-sm transition-all">
                  Kelola Pendaftar
                </Button>
              </Link>
              <Link href="/admin-dinas/peserta-aktif">
                <Button variant="outline" className="bg-emerald-500/20 border-emerald-400/40 text-emerald-100 hover:bg-emerald-500/30 hover:text-white font-medium rounded-xl px-5 h-10 text-xs sm:text-sm transition-all gap-1.5">
                  <GraduationCap className="h-4 w-4 text-emerald-300" /> Peserta Aktif
                </Button>
              </Link>
            </div>
          </div>
          
          <div className="hidden lg:flex shrink-0">
            <div className="relative w-40 h-40">
              <div className="absolute inset-0 bg-gradient-to-tr from-blue-400 to-indigo-300 rounded-[2rem] rotate-6 opacity-50 blur-lg animate-pulse" />
              <div className="absolute inset-0 bg-gradient-to-tr from-blue-400 to-indigo-300 rounded-[2rem] -rotate-6 shadow-2xl flex items-center justify-center border border-white/20 backdrop-blur-sm">
                <UserCheck className="w-20 h-20 text-white drop-shadow-md" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Kesbangpol Verifikasi Izin Stats */}
      {session.user.role === "ADMIN_KESBANGPOL" && (
        <div className="mb-8">
          <div className="flex flex-col gap-1 mb-4">
            <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2.5">
              <ShieldCheck className="h-5 w-5 text-indigo-500" /> Verifikasi Izin Magang
            </h2>
            <p className="text-sm text-muted-foreground">Pantau status pengajuan izin magang secara real-time.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard title="Menunggu Review" value={totalPending + totalReview} icon={Clock} color="text-amber-700 dark:text-amber-400" bgColor="bg-amber-500/10" />
            <StatCard title="Disetujui" value={totalDisetujui} icon={CheckCircle2} color="text-emerald-700 dark:text-emerald-400" bgColor="bg-emerald-500/10" />
            <StatCard title="Ditolak" value={totalDitolak} icon={XCircle} color="text-red-700 dark:text-red-400" bgColor="bg-red-500/10" />
            <StatCard title="Total Pengajuan" value={totalPending + totalReview + totalDisetujui + totalDitolak} icon={FileText} color="text-indigo-700 dark:text-indigo-400" bgColor="bg-indigo-500/10" />
          </div>
        </div>
      )}

      {/* Stat Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <Link href="/admin-dinas/lowongan" className="block group">
          <Card className="bg-card/50 border-border/40 backdrop-blur-xl rounded-2xl overflow-hidden hover:shadow-lg transition-all hover:bg-card cursor-pointer h-full">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Lowongan Magang</CardTitle>
              <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-blue-500/10 to-indigo-500/10 border border-blue-500/20 flex items-center justify-center text-blue-500 group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-300">
                <Briefcase className="h-6 w-6" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-black text-foreground tracking-tight">{lowonganCount}</div>
              <p className="text-sm text-muted-foreground mt-2 font-medium flex items-center gap-1.5">
                <Activity className="w-4 h-4" /> Posisi Terbuka Saat Ini
              </p>
            </CardContent>
            <div className="h-1 w-full bg-gradient-to-r from-blue-500 to-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity" />
          </Card>
        </Link>

        <Link href="/admin-dinas/pendaftaran" className="block group">
          <Card className="bg-card/50 border-border/40 backdrop-blur-xl rounded-2xl overflow-hidden hover:shadow-lg transition-all hover:bg-card cursor-pointer h-full">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Total Berkas Masuk</CardTitle>
              <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-teal-500/10 to-emerald-500/10 border border-teal-500/20 flex items-center justify-center text-teal-600 dark:text-teal-400 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
                <FileText className="h-6 w-6" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-black text-foreground tracking-tight">{pendaftarCount}</div>
              <p className="text-sm text-teal-700 dark:text-teal-400 mt-2 font-medium flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" /> Mahasiswa Mendaftar
              </p>
            </CardContent>
            <div className="h-1 w-full bg-gradient-to-r from-teal-500 to-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity" />
          </Card>
        </Link>

        <Link href="/admin-dinas/peserta-aktif" className="block group sm:col-span-2 lg:col-span-1">
          <Card className="bg-card/50 border-border/40 backdrop-blur-xl rounded-2xl overflow-hidden hover:shadow-lg transition-all hover:bg-card cursor-pointer h-full border-emerald-500/20">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Peserta Magang Aktif</CardTitle>
              <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
                <GraduationCap className="h-6 w-6" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-black text-foreground tracking-tight">{pesertaAktifCount}</div>
              <p className="text-sm text-emerald-700 dark:text-emerald-400 mt-2 font-medium flex items-center gap-1.5">
                <UserCheck className="w-4 h-4" /> Sedang Aktif Bertugas
              </p>
            </CardContent>
            <div className="h-1 w-full bg-gradient-to-r from-emerald-500 to-teal-500 opacity-0 group-hover:opacity-100 transition-opacity" />
          </Card>
        </Link>
      </div>

      {/* Recent Applications List */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-1">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2.5">
              <Clock className="h-5 w-5 text-indigo-500" /> Pendaftaran Terbaru
            </h2>
            <p className="text-sm text-muted-foreground mt-1">Calon peserta magang yang baru masuk</p>
          </div>
          <Link href="/admin-dinas/pendaftaran" className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 hover:underline flex items-center">
            Lihat Semua Pendaftar <ChevronRight className="w-4 h-4 ml-0.5" />
          </Link>
        </div>

        {pendaftaran.length === 0 ? (
          <Card className="bg-card/50 border-dashed shadow-none rounded-3xl overflow-hidden">
            <CardContent className="p-16 flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                <FileText className="h-8 w-8 text-muted-foreground/40" />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-1">Belum ada berkas</h3>
              <p className="text-muted-foreground text-sm max-w-sm">Belum ada berkas pendaftaran magang yang masuk ke instansi Anda.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {pendaftaran.slice(0, 6).map((p) => (
              <div key={p.id} className="relative p-6 rounded-3xl bg-card border border-border/50 shadow-sm hover:shadow-md hover:border-indigo-500/30 transition-all duration-300 group flex flex-col justify-between overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-indigo-500/5 to-transparent rounded-bl-full pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity" />
                
                <div className="relative z-10 flex flex-col h-full">
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <h3 className="text-lg font-bold text-foreground leading-tight line-clamp-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      {p.user.namaLengkap}
                    </h3>
                    <span className={`shrink-0 border font-bold uppercase tracking-widest text-[10px] rounded-full px-2.5 py-1 ${
                      p.status === 'PENDING' ? 'bg-amber-500/10 text-amber-800 dark:text-amber-400 border-amber-500/20' :
                      p.status === 'REVIEW' ? 'bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20' :
                      p.user.statusMagang === 'SELESAI_MAGANG' ? 'bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/20' :
                      p.status === 'DITERIMA' ? 'bg-teal-500/10 text-teal-700 dark:text-teal-400 border-teal-500/20' :
                      'bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20'
                    }`}>
                      {p.user.statusMagang === 'SELESAI_MAGANG' ? 'SELESAI' : p.status}
                    </span>
                  </div>
                  
                  <div className="flex flex-col gap-2 mt-auto">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground font-medium bg-muted/50 w-fit px-3 py-1.5 rounded-lg border border-border/40">
                      <Briefcase className="w-3.5 h-3.5 text-indigo-500" />
                      <span className="line-clamp-1">{p.lowongan.posisi}</span>
                    </div>
                  </div>
                </div>
                
                <div className="relative z-10 mt-6 pt-4 border-t border-border/50 flex items-center justify-between text-[11px] font-semibold text-muted-foreground uppercase tracking-widest">
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-indigo-500" /> 
                    <span>Masuk: {new Date(p.createdAt).toLocaleDateString("id-ID", { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                  </div>
                  <Link href="/admin-dinas/pendaftaran" aria-label={`Lihat pendaftaran ${p.user.namaLengkap}`} className="opacity-0 group-hover:opacity-100 focus:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all text-indigo-700 dark:text-indigo-400 p-1 bg-indigo-50 dark:bg-indigo-950/30 rounded-full">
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

function StatCard({ title, value, icon: Icon, color, bgColor }: { title: string, value: number, icon: any, color: string, bgColor: string }) {
  return (
    <Card className="overflow-hidden border-border/50 shadow-sm">
      <CardContent className="p-6">
        <div className="flex items-center gap-4">
          <div className={`${bgColor} ${color} p-4 rounded-xl`}>
            <Icon className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <h3 className="text-2xl font-bold text-foreground mt-1">{value}</h3>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
