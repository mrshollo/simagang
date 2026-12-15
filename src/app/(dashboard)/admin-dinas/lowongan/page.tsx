import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Briefcase, Users, Hash } from "lucide-react";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { LowonganFormModal } from "./lowongan-form-modal";
import { LowonganDeleteBtn } from "./lowongan-delete-btn";
import { PendaftarModal } from "@/components/pendaftar-modal";
import { PaginationControls } from "@/components/pagination-controls";
import { LowonganCsvImportModal } from "@/components/lowongan-csv-import-modal";
import { ExportReportButtons } from "@/components/export-report-buttons";

export default async function LowonganDinasPage(props: { searchParams: Promise<{ page?: string }> }) {
  const session = await getServerSession(authOptions);

  if (!session || !["ADMIN_DINAS", "ADMIN_KESBANGPOL"].includes(session.user.role) || !session.user.dinasId) {
    redirect("/login");
  }

  const searchParams = await props.searchParams;
  const page = Math.max(1, parseInt(searchParams?.page || "1") || 1);
  const limit = 6;
  const skip = (page - 1) * limit;

  const [totalCount, lowonganList, dinas, allLowonganExport] = await Promise.all([
    prisma.lowongan.count({ where: { dinasId: session.user.dinasId } }),
    prisma.lowongan.findMany({
      where: { dinasId: session.user.dinasId },
      include: {
        _count: { select: { pendaftaran: true } },
        pendaftaran: { select: { status: true } }
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit
    }),
    prisma.dinas.findUnique({
      where: { id: session.user.dinasId },
      select: { namaDinas: true }
    }),
    prisma.lowongan.findMany({
      where: { dinasId: session.user.dinasId },
      include: {
        _count: { select: { pendaftaran: true } },
        pendaftaran: { select: { status: true } }
      },
      orderBy: { createdAt: 'desc' }
    })
  ]);

  const totalPages = Math.ceil(totalCount / limit);
  const dinasName = dinas?.namaDinas || "Instansi Pemerintah Kabupaten Bekasi";

  const exportHeaders = [
    "Posisi / Unit Kerja",
    "Status",
    "Kuota",
    "Total Pendaftar",
    "Peserta Aktif",
    "Selesai Magang",
    "Deskripsi Singkat",
    "Tanggal Dibuat",
  ];

  const exportRows = allLowonganExport.map((l) => [
    l.posisi,
    l.isOpen ? "Aktif (Dibuka)" : "Tutup",
    l.kuota,
    l._count?.pendaftaran || 0,
    l.pendaftaran?.filter((p: any) => p.status === "DITERIMA").length || 0,
    l.pendaftaran?.filter((p: any) => p.status === "SELESAI").length || 0,
    l.deskripsi || "-",
    new Date(l.createdAt).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }),
  ]);

  const totalKuota = allLowonganExport.reduce((acc, l) => acc + (l.kuota || 0), 0);
  const totalPendaftar = allLowonganExport.reduce((acc, l) => acc + (l._count?.pendaftaran || 0), 0);
  const totalAktif = allLowonganExport.reduce(
    (acc, l) => acc + l.pendaftaran.filter((p) => p.status === "DITERIMA").length,
    0
  );

  return (
    <div className="space-y-8 w-full max-w-none pb-10">
      <div className="flex flex-wrap items-center justify-between gap-4 w-full mb-2">
        <div className="text-left flex-1 min-w-[260px]">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight flex items-center gap-2 text-foreground">
            <Briefcase className="h-5 w-5 sm:h-6 sm:w-6 text-indigo-500 shrink-0" /> 
            <span>Manajemen Lowongan</span>
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Kelola daftar lowongan magang yang tersedia di instansi Anda. Tambahkan posisi baru untuk mencari kandidat terbaik.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto shrink-0">
          <ExportReportButtons
            title="Laporan Data Posisi Lowongan Magang"
            subtitle="Daftar formasi kebutuhan magang, kuota ketersediaan, dan akumulasi pendaftar."
            dinasName={dinasName}
            filename={`laporan_lowongan_${dinasName.toLowerCase().replace(/[^a-z0-9]/g, "_")}`}
            headers={exportHeaders}
            rows={exportRows}
            summaryStats={[
              { label: "Total Posisi", value: `${allLowonganExport.length} Formasi` },
              { label: "Total Kuota", value: `${totalKuota} Orang` },
              { label: "Pendaftar Masuk", value: `${totalPendaftar} Orang` },
              { label: "Peserta Aktif", value: `${totalAktif} Orang` },
            ]}
          />
          <LowonganCsvImportModal dinasId={session.user.dinasId} />
          <LowonganFormModal dinasId={session.user.dinasId} />
        </div>
      </div>

      {lowonganList.length === 0 ? (
        <Card className="bg-card/50 border-dashed shadow-none rounded-3xl overflow-hidden">
          <CardContent className="p-16 flex flex-col items-center justify-center text-center">
            <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-4">
              <Briefcase className="h-10 w-10 text-muted-foreground/40" />
            </div>
            <h3 className="text-xl font-bold text-foreground mb-2">Belum ada lowongan</h3>
            <p className="text-muted-foreground max-w-md">
              Anda belum membuat lowongan magang apapun. Klik tombol di atas untuk mulai membuat lowongan baru.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {lowonganList.map((l) => (
            <Card key={l.id} className="bg-card/50 backdrop-blur-xl border-border/50 shadow-sm hover:shadow-md hover:border-indigo-500/30 transition-all duration-300 group overflow-hidden rounded-3xl flex flex-col">
              <div className="p-6 flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div className="flex gap-3 items-center">
                    <div className="p-3 bg-indigo-500/10 rounded-2xl text-indigo-600 dark:text-indigo-400 group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-300 shrink-0">
                      <Briefcase className="w-5 h-5" />
                    </div>
                    {l.isOpen ? (
                      <span className="px-2.5 py-1 rounded-md bg-emerald-500/10 text-emerald-600 text-[11px] font-bold border border-emerald-500/20 uppercase tracking-wider">Aktif</span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-md bg-red-500/10 text-red-600 text-[11px] font-bold border border-red-500/20 uppercase tracking-wider">Tutup</span>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <LowonganFormModal dinasId={session.user.dinasId as string} lowongan={l} />
                    <LowonganDeleteBtn id={l.id} dinasId={session.user.dinasId as string} />
                  </div>
                </div>
                
                <h4 className="text-lg font-bold text-foreground mb-2 line-clamp-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                  {l.posisi}
                </h4>
                
                <p className="text-sm text-muted-foreground line-clamp-3 mb-6 flex-1">
                  {l.deskripsi || "Tidak ada deskripsi"}
                </p>

                <div className="grid grid-cols-3 gap-2 mt-auto pt-4 border-t border-border/50 mb-3">
                  <div className="flex flex-col items-center justify-center p-2 rounded-xl bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20">
                    <span className="text-[10px] font-bold uppercase tracking-wider opacity-80">Slot</span>
                    <span className="text-lg font-black">{l.kuota}</span>
                  </div>
                  <div className="flex flex-col items-center justify-center p-2 rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
                    <span className="text-[10px] font-bold uppercase tracking-wider opacity-80">Aktif</span>
                    <span className="text-lg font-black">{l.pendaftaran.filter(p => p.status === 'DITERIMA').length}</span>
                  </div>
                  <div className="flex flex-col items-center justify-center p-2 rounded-xl bg-blue-500/10 text-blue-700 dark:text-blue-300 border border-blue-500/20">
                    <span className="text-[10px] font-bold uppercase tracking-wider opacity-80">Selesai</span>
                    <span className="text-lg font-black">{l.pendaftaran.filter(p => p.status === 'SELESAI').length}</span>
                  </div>
                </div>

                <div className="w-full flex">
                  <PendaftarModal lowonganId={l.id} count={l._count.pendaftaran} posisi={l.posisi} />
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
