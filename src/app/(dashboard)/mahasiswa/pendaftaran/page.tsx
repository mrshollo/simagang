import { Card, CardContent } from "@/components/ui/card";
import { FileText, Building2, Calendar, Clock, CheckCircle2, XCircle, Search, MessageSquareQuote, Briefcase, ChevronLeft, ChevronRight, Hash, ArrowRightLeft } from "lucide-react";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ClientSearch } from "./client-search"; 
import { CancelButton } from "./cancel-button";
import { PindahDivisiModal } from "./pindah-divisi-modal";
import { PendaftaranDetailModal } from "./pendaftaran-detail-modal";
import { PaginationControls } from "@/components/pagination-controls";

export default async function MahasiswaPendaftaran(props: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const searchParams = await props.searchParams;
  const rawQ = searchParams?.q || "";
  const q = rawQ.substring(0, 50); // Anti-DOS: Batasi query max 50 karakter
  const page = parseInt(searchParams?.page || "1") || 1;
  const take = 6;
  const skip = (page - 1) * take;

  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "MAHASISWA") {
    redirect("/login");
  }

  // Build where clause
  const whereClause: any = {
    userId: session.user.id,
  };

  if (q) {
    whereClause.OR = [
      { lowongan: { posisi: { contains: q, mode: 'insensitive' } } },
      { lowongan: { dinas: { namaDinas: { contains: q, mode: 'insensitive' } } } },
      { id: { contains: q, mode: 'insensitive' } },
    ];
  }

  const totalItems = await prisma.pendaftaran.count({ where: whereClause });
  const totalPages = Math.ceil(totalItems / take) || 1;

  // Get student's applications
  const pendaftaranList = await prisma.pendaftaran.findMany({
    where: whereClause,
    include: {
      lowongan: {
        include: { dinas: true }
      },
      perizinanKesbangpol: true
    },
    orderBy: { createdAt: 'desc' },
    skip,
    take,
  });

  const permohonanPending = await prisma.permohonanPindah.findFirst({
    where: { userId: session.user.id, status: "PENDING" },
    include: { lowonganTujuan: true }
  });

  const currentUser = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { statusMagang: true }
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4 w-full mb-6">
        <div className="text-left flex-1 min-w-[280px]">
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2 text-foreground">
            <Clock className="h-6 w-6 text-emerald-500" /> Status Pendaftaran
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Pantau seluruh riwayat lamaran magang Anda di Instansi Pemerintah.</p>
        </div>
        
        {/* Real-time Client Search Form */}
        <div className="w-full sm:w-auto sm:max-w-[320px] shrink-0">
          <ClientSearch initialQuery={q} />
        </div>
      </div>

      {pendaftaranList.length === 0 ? (
        <Card className="bg-card/50 border-border/50 border-dashed shadow-sm rounded-2xl overflow-hidden">
          <CardContent className="p-10 flex flex-col items-center justify-center text-center">
            <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center mb-4 border border-border">
               {q ? <Search className="h-8 w-8 text-muted-foreground" aria-hidden="true" /> : <FileText className="h-8 w-8 text-muted-foreground" aria-hidden="true" />}
            </div>
            <h2 className="text-lg font-bold text-foreground mb-2">
              {q ? "Pencarian tidak ditemukan" : "Belum ada riwayat lamaran"}
            </h2>
            <p className="text-sm text-muted-foreground max-w-md mb-6">
              {q ? `Tidak ada lamaran yang cocok dengan kata kunci "${q}".` : "Kembangkan karirmu dan mulai pengalaman magang pertamamu di Instansi Pemerintahan sekarang juga."}
            </p>
            {!q && (
              <Link href="/lowongan">
                <Button className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-lg shadow-emerald-500/20 px-6">
                  <Search className="w-4 h-4 mr-2" aria-hidden="true" /> Cari Lowongan Magang
                </Button>
              </Link>
            )}
          </CardContent>
        </Card>
      ) : (
        <>
          <h2 className="sr-only">Daftar Pendaftaran Magang</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {pendaftaranList.map((p) => {
              return (
                <Card key={p.id} className="p-0 bg-card border-border shadow-sm hover:shadow-md transition-all rounded-2xl overflow-hidden group h-full">
                  <div className="flex flex-col h-full">
                    <div className="p-5 md:p-6 flex-1 flex flex-col">
                      <div className="flex flex-wrap items-center justify-between gap-2.5 mb-3">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border uppercase tracking-wider ${
                          p.status === "PENDING" ? "bg-amber-500/10 text-amber-800 dark:text-amber-400 border-amber-500/20" :
                          p.status === "REVIEW" ? "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20" :
                          p.status === "SELESAI" ? "bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/20" :
                          p.status === "DITERIMA" ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20" :
                          p.status === "DIBATALKAN" ? "bg-gray-500/10 text-gray-700 dark:text-gray-300 border-gray-500/20" :
                          "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20"
                        }`}>
                          {p.status === "PENDING" && <Clock className="w-3 h-3" />}
                          {p.status === "REVIEW" && <Search className="w-3 h-3" />}
                          {(p.status === "DITERIMA" || p.status === "SELESAI") && <CheckCircle2 className="w-3 h-3" />}
                          {(p.status === "DITOLAK" || p.status === "DIBATALKAN") && <XCircle className="w-3 h-3" />}
                          {p.status}
                        </span>
                        
                        <div className="flex items-center gap-2">
                          {p.status === "PENDING" && <CancelButton pendaftaranId={p.id} />}
                          
                          {p.status === "DITERIMA" && (
                            permohonanPending && permohonanPending.lowonganAsalId === p.lowonganId ? (
                              <div className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 px-2 py-1 rounded-md border border-emerald-200 dark:border-emerald-900 flex items-center gap-1" title="Menunggu persetujuan pindah divisi">
                                <ArrowRightLeft className="w-3 h-3" /> Memproses Pindah
                              </div>
                            ) : (
                              <PindahDivisiModal dinasId={p.lowongan.dinasId} currentLowonganId={p.lowonganId} lowonganName={p.lowongan.posisi} />
                            )
                          )}
                          
                          {/* ID Unik */}
                          <div className="text-[10px] font-mono text-muted-foreground bg-muted/50 px-2 py-1 rounded-md border border-border/50 flex items-center gap-1" title="ID Pendaftaran">
                            <Hash className="w-3 h-3" />
                            {p.id.slice(-8).toUpperCase()}
                          </div>
                        </div>
                      </div>

                      <h3 className="font-bold text-lg md:text-xl text-foreground group-hover:text-emerald-500 transition-colors mb-1.5 line-clamp-2">
                        {p.lowongan.posisi}
                      </h3>
                      <div className="flex items-center gap-1.5 text-[13px] text-muted-foreground font-medium mb-2">
                        <Building2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" /> 
                        <span className="line-clamp-1">{p.lowongan.dinas.namaDinas}</span>
                      </div>
                      
                      <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground font-medium mb-2">
                        <Calendar className="h-3.5 w-3.5 shrink-0 text-emerald-500" /> 
                        <span>Dikirim pada: {p.createdAt.toLocaleDateString("id-ID", { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                      </div>

                      <div className="mt-auto pt-2">
                        <PendaftaranDetailModal p={p} />
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-border pt-6 mt-6">
              <PaginationControls currentPage={page} totalPages={totalPages} />
            </div>
          )}
        </>
      )}
    </div>
  );
}
