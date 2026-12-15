import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRightLeft, Clock, Search, User, Briefcase, ChevronRight } from "lucide-react";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { ProsesPindahModal } from "./proses-pindah-modal";
import { ClientSearch } from "../../mahasiswa/pendaftaran/client-search";
import { PaginationControls } from "@/components/pagination-controls";
import { ExportReportButtons } from "@/components/export-report-buttons";

export default async function PermohonanPindahAdminDinasPage(props: { searchParams: Promise<{ q?: string, page?: string }> }) {
  const session = await getServerSession(authOptions);

  if (!session || !["ADMIN_DINAS", "ADMIN_KESBANGPOL"].includes(session.user.role) || !session.user.dinasId) {
    redirect("/login");
  }

  const searchParams = await props.searchParams;
  const rawQ = searchParams?.q || "";
  const q = rawQ.substring(0, 50);

  const page = Math.max(1, parseInt(searchParams?.page || "1") || 1);
  const limit = 6;
  const skip = (page - 1) * limit;

  const whereCondition = {
      lowonganAsal: {
        dinasId: session.user.dinasId
      },
      ...(q ? {
        OR: [
          { user: { namaLengkap: { contains: q, mode: 'insensitive' as const } } },
          { lowonganAsal: { posisi: { contains: q, mode: 'insensitive' as const } } },
          { lowonganTujuan: { posisi: { contains: q, mode: 'insensitive' as const } } },
        ]
      } : {})
  };

  const [totalCount, permohonanList, dinas, allPermohonanExport] = await Promise.all([
    prisma.permohonanPindah.count({ where: whereCondition }),
    prisma.permohonanPindah.findMany({
      where: whereCondition,
      include: {
        user: true,
        lowonganAsal: true,
        lowonganTujuan: true
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit
    }),
    prisma.dinas.findUnique({
      where: { id: session.user.dinasId },
      select: { namaDinas: true }
    }),
    prisma.permohonanPindah.findMany({
      where: whereCondition,
      include: {
        user: true,
        lowonganAsal: true,
        lowonganTujuan: true
      },
      orderBy: { createdAt: 'desc' }
    })
  ]);

  const totalPages = Math.ceil(totalCount / limit);
  const dinasName = dinas?.namaDinas || "Instansi Pemerintah Kabupaten Bekasi";

  const exportHeaders = [
    "Nama Lengkap",
    "Divisi / Unit Asal",
    "Divisi / Unit Tujuan",
    "Status Pengajuan",
    "Alasan Permohonan",
    "Tanggal Diajukan",
    "Catatan Dinas",
  ];

  const exportRows = allPermohonanExport.map((p) => [
    p.user?.namaLengkap || "-",
    p.lowonganAsal?.posisi || "-",
    p.lowonganTujuan?.posisi || "-",
    p.status,
    p.alasan || "-",
    new Date(p.createdAt).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }),
    p.catatanDinas || "-",
  ]);

  const countDisetujui = allPermohonanExport.filter((p) => p.status === "DISETUJUI").length;
  const countPending = allPermohonanExport.filter((p) => p.status === "PENDING").length;
  const countDitolak = allPermohonanExport.filter((p) => p.status === "DITOLAK").length;

  return (
    <div className="space-y-8 w-full max-w-none pb-10">
      <div className="flex flex-wrap items-center justify-between gap-4 w-full mb-2">
        <div className="text-left flex-1 min-w-[260px]">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight flex items-center gap-2 text-foreground">
            <ArrowRightLeft className="h-5 w-5 sm:h-6 sm:w-6 text-indigo-500 shrink-0" /> 
            <span>Permohonan Pindah Divisi</span>
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Kelola pengajuan pindah divisi/lowongan dari peserta magang di instansi Anda.
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto shrink-0">
          <ExportReportButtons
            title="Laporan Permohonan Pindah Divisi Magang"
            subtitle="Rekapitulasi berkas pengajuan rotasi internal divisi magang di lingkungan dinas."
            dinasName={dinasName}
            filename={`laporan_pindah_divisi_${dinasName.toLowerCase().replace(/[^a-z0-9]/g, "_")}`}
            headers={exportHeaders}
            rows={exportRows}
            summaryStats={[
              { label: "Total Permohonan", value: `${allPermohonanExport.length} Berkas` },
              { label: "Disetujui", value: `${countDisetujui} Orang` },
              { label: "Menunggu Review", value: `${countPending} Orang` },
              { label: "Ditolak", value: `${countDitolak} Orang` },
            ]}
          />
          <div className="w-full sm:w-[260px] md:w-[300px]">
            <ClientSearch initialQuery={q} />
          </div>
        </div>
      </div>

      {permohonanList.length === 0 ? (
        <Card className="bg-card/50 border-dashed shadow-none rounded-3xl overflow-hidden">
          <CardContent className="p-16 flex flex-col items-center justify-center text-center">
            <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-4">
              <ArrowRightLeft className="h-10 w-10 text-muted-foreground/40" />
            </div>
            <h3 className="text-xl font-bold text-foreground mb-2">Belum ada permohonan</h3>
            <p className="text-muted-foreground max-w-md">
              Belum ada permohonan pindah divisi yang diajukan oleh mahasiswa magang.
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
                    <User className="w-5 h-5" />
                  </div>
                  <span className={`px-2.5 py-1 text-[10px] font-bold rounded-full uppercase tracking-wider border shrink-0 ${
                    p.status === "PENDING" ? "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-500" :
                    p.status === "DISETUJUI" ? "bg-teal-100 text-teal-700 border-teal-200 dark:bg-teal-500/10 dark:text-teal-500" :
                    "bg-red-100 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-500"
                  }`}>
                    {p.status}
                  </span>
                </div>
                
                <h4 className="text-lg font-bold text-foreground mb-4 line-clamp-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                  {p.user.namaLengkap}
                </h4>
                
                <div className="space-y-3 flex-1">
                  <div className="flex flex-col gap-2 p-3 rounded-xl bg-muted/40 border border-border/40">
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
                    <span className="font-semibold text-[11px] uppercase tracking-wider text-muted-foreground mb-1.5 block">Alasan Pindah</span>
                    <p className="text-foreground/80 line-clamp-3 leading-relaxed">{p.alasan}</p>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-border/50 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground bg-muted px-2.5 py-1.5 rounded-lg">
                    <Clock className="w-3 h-3" />
                    {p.createdAt.toLocaleDateString("id-ID", { day: 'numeric', month: 'short', year: 'numeric' })}
                  </div>
                  
                  <div className="shrink-0">
                    <ProsesPindahModal 
                      permohonanId={p.id} 
                      currentStatus={p.status} 
                      currentCatatan={p.catatanDinas} 
                      namaLengkap={p.user.namaLengkap}
                      asal={p.lowonganAsal.posisi}
                      tujuan={p.lowonganTujuan.posisi}
                    />
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <PaginationControls currentPage={page} totalPages={totalPages} />
      )}
    </div>
  );
}
