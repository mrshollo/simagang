import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRightLeft, Clock, Briefcase, ChevronRight } from "lucide-react";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { PaginationControls } from "@/components/pagination-controls";

export default async function PermohonanPindahMahasiswaPage(props: { searchParams: Promise<{ page?: string }> }) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "MAHASISWA") {
    redirect("/login");
  }
  const searchParams = await props.searchParams;
  const page = Math.max(1, parseInt(searchParams?.page || "1") || 1);
  const limit = 6;
  const skip = (page - 1) * limit;

  const [totalCount, permohonanList] = await Promise.all([
    prisma.permohonanPindah.count({ where: { userId: session.user.id } }),
    prisma.permohonanPindah.findMany({
      where: { userId: session.user.id },
      include: {
        lowonganAsal: true,
        lowonganTujuan: true
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit
    })
  ]);

  const totalPages = Math.ceil(totalCount / limit);

  return (
    <div className="space-y-8 w-full max-w-none pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 w-full mb-2">
        <div className="min-w-0 flex-1">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight flex items-center gap-2 text-foreground">
            <ArrowRightLeft className="h-5 w-5 sm:h-6 sm:w-6 text-indigo-500 shrink-0" /> 
            <span>Riwayat Pindah Divisi</span>
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Pantau status permohonan pindah divisi magang yang pernah Anda ajukan.
          </p>
        </div>
      </div>

      {permohonanList.length === 0 ? (
        <Card className="bg-card/50 border-dashed shadow-none rounded-3xl overflow-hidden">
          <CardContent className="p-16 flex flex-col items-center justify-center text-center">
            <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-4">
              <ArrowRightLeft className="h-10 w-10 text-muted-foreground/40" />
            </div>
            <h3 className="text-xl font-bold text-foreground mb-2">Belum ada riwayat</h3>
            <p className="text-muted-foreground max-w-md">
              Anda belum pernah mengajukan permohonan pindah divisi.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {permohonanList.map((p) => (
            <Card key={p.id} className="bg-card/50 backdrop-blur-xl border-border/50 shadow-sm hover:shadow-md hover:border-indigo-500/30 transition-all duration-300 group overflow-hidden rounded-3xl flex flex-col">
              <div className="p-6 flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div className="p-3 bg-indigo-500/10 rounded-2xl text-indigo-600 dark:text-indigo-400 group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-300 shrink-0">
                    <ArrowRightLeft className="w-5 h-5" />
                  </div>
                  <span className={`px-2.5 py-1 text-[10px] font-bold rounded-full uppercase tracking-wider border shrink-0 ${
                    p.status === "PENDING" ? "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-500" :
                    p.status === "DISETUJUI" ? "bg-teal-100 text-teal-700 border-teal-200 dark:bg-teal-500/10 dark:text-teal-500" :
                    "bg-red-100 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-500"
                  }`}>
                    {p.status}
                  </span>
                </div>
                
                <div className="space-y-3 flex-1">
                  <div className="flex flex-col gap-2 p-3 rounded-xl bg-muted/40 border border-border/40 mt-2">
                    <div className="flex items-center gap-2">
                      <Briefcase className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                      <span className="text-sm text-muted-foreground line-clamp-1">{p.lowonganAsal.posisi}</span>
                    </div>
                    <div className="flex items-center gap-2 pl-1">
                      <ChevronRight className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                      <span className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 line-clamp-1">{p.lowonganTujuan.posisi}</span>
                    </div>
                  </div>

                  <div className="text-sm bg-background border border-border/50 rounded-xl p-3 shadow-sm">
                    <span className="font-semibold text-[11px] uppercase tracking-wider text-muted-foreground mb-1.5 block">Alasan Pengajuan</span>
                    <p className="text-foreground/80 line-clamp-3 leading-relaxed text-xs">{p.alasan}</p>
                  </div>

                  {p.catatanDinas && p.status !== "PENDING" && (
                    <div className={`text-sm border rounded-xl p-3 shadow-sm mt-2 ${
                      p.status === "DISETUJUI" ? "bg-teal-500/5 border-teal-200" : "bg-red-500/5 border-red-200"
                    }`}>
                      <span className={`font-semibold text-[11px] uppercase tracking-wider mb-1.5 block ${
                        p.status === "DISETUJUI" ? "text-teal-700" : "text-red-700"
                      }`}>Catatan Instansi</span>
                      <p className="text-foreground/80 line-clamp-3 leading-relaxed text-xs">{p.catatanDinas}</p>
                    </div>
                  )}
                </div>

                <div className="mt-6 pt-4 border-t border-border/50 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground bg-muted px-2.5 py-1.5 rounded-lg">
                    <Clock className="w-3 h-3" />
                    {p.createdAt.toLocaleDateString("id-ID", { day: 'numeric', month: 'short', year: 'numeric' })}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-8">
          <PaginationControls currentPage={page} totalPages={totalPages} />
        </div>
      )}
    </div>
  );
}
