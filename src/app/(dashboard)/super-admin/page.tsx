import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Building2, ShieldCheck, ArrowUpRight, Plus, Activity } from "lucide-react";
import prisma from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { DinasFormModal } from "./dinas/dinas-form-modal";

export default async function SuperAdminDashboard() {
  const usersCount = await prisma.user.count();
  const dinasCount = await prisma.dinas.count();
  const lowonganCount = await prisma.lowongan.count();

  const latestDinas = await prisma.dinas.findMany({
    take: 5,
    include: { _count: { select: { lowongan: true, admin: true } } }
  });

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-amber-900 via-amber-800 to-orange-900 text-white shadow-xl p-6 lg:p-8 mb-8">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-white/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-80 h-80 rounded-full bg-orange-400/20 blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl text-center lg:text-left mx-auto lg:mx-0">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 backdrop-blur-md text-[11px] sm:text-xs font-medium mb-1">
              <ShieldCheck className="w-3 h-3 text-amber-300" />
              <span>Sistem Manajemen Magang</span>
            </div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight leading-tight">
              Dashboard <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-orange-200">Super Admin</span> 🚀
            </h1>
            <p className="text-amber-100/80 text-sm md:text-base max-w-xl leading-relaxed mx-auto lg:mx-0">
              Kelola data Instansi Pemerintahan, akun Administrator, dan monitoring seluruh sistem SIMAGANG secara terpusat.
            </p>
          </div>
          
          <div className="shrink-0 relative">
            <DinasFormModal />
          </div>
        </div>
      </div>

      {/* Stat Grid */}
      <div className="grid gap-5 md:grid-cols-3">
        <Card className="bg-card border-border shadow-sm rounded-2xl overflow-hidden relative animate-in fade-in zoom-in duration-500 hover:-translate-y-1 hover:shadow-lg transition-all cursor-default">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Total Pengguna</CardTitle>
            <div className="h-10 w-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-500">
              <Users className="h-5 w-5" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-foreground">{usersCount}</div>
            <p className="text-xs text-emerald-500 font-medium mt-2 flex items-center gap-1">
              <ArrowUpRight className="h-3.5 w-3.5" /> Terverifikasi di sistem
            </p>
          </CardContent>
        </Card>

        <Card className="bg-card border-border shadow-sm rounded-2xl overflow-hidden relative animate-in fade-in zoom-in duration-500 delay-150 fill-mode-both hover:-translate-y-1 hover:shadow-lg transition-all cursor-default">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Dinas Terdaftar</CardTitle>
            <div className="h-10 w-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500">
              <Building2 className="h-5 w-5" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-foreground">{dinasCount}</div>
            <p className="text-xs text-muted-foreground font-medium mt-2">Dinas & Instansi SKPD</p>
          </CardContent>
        </Card>

        <Card className="bg-card border-border shadow-sm rounded-2xl overflow-hidden relative animate-in fade-in zoom-in duration-500 delay-300 fill-mode-both hover:-translate-y-1 hover:shadow-lg transition-all cursor-default">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Total Lowongan</CardTitle>
            <div className="h-10 w-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-500">
              <Activity className="h-5 w-5" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-foreground">{lowonganCount}</div>
            <p className="text-xs text-emerald-500 font-medium mt-2">Posisi Magang Aktif</p>
          </CardContent>
        </Card>
      </div>

      {/* Table Dinas List */}
      <Card className="bg-card border-border shadow-sm rounded-2xl overflow-hidden p-0 gap-0 animate-in fade-in slide-in-from-bottom-6 duration-700 delay-500 fill-mode-both">
        <CardHeader className="border-b border-border/80 p-6">
          <CardTitle className="text-base font-bold text-foreground flex items-center gap-2">
            <Building2 className="h-5 w-5 text-emerald-500" /> Daftar Dinas & SKPD
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {latestDinas.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground text-sm">Belum ada dinas yang terdaftar.</div>
          ) : (
            <div className="divide-y divide-border/60">
              {latestDinas.map((d) => (
                <div key={d.id} className="p-4 flex items-center justify-between hover:bg-muted/60 transition-colors">
                  <div>
                    <h4 className="font-semibold text-foreground text-sm">{d.namaDinas}</h4>
                    <p className="text-xs text-muted-foreground mt-0.5 max-w-lg truncate">{d.deskripsi || "Tidak ada deskripsi"}</p>
                  </div>
                  <div className="flex items-center gap-4 text-xs">
                    <span className="px-3 py-1 rounded-full bg-muted border border-border text-foreground font-medium">
                      {d._count.lowongan} Lowongan
                    </span>
                    <span className="px-3 py-1 rounded-full bg-muted border border-border text-foreground font-medium">
                      {d._count.admin} Admin
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
