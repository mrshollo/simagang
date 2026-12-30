import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, Download, Calendar, User, Briefcase, GraduationCap } from "lucide-react";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ProsesModal } from "./proses-modal";
import { SelesaiMagangBtn } from "./selesai-magang-btn";
import { AdminPindahDivisiModal } from "@/components/admin-pindah-divisi-modal";
import { IdCardModal } from "@/components/id-card-modal";
import { ClientSearch } from "../../mahasiswa/pendaftaran/client-search";
import { PaginationControls } from "@/components/pagination-controls";
import { ExportReportButtons } from "@/components/export-report-buttons";

export default async function PendaftaranAdminDinasPage(props: { searchParams: Promise<{ q?: string, page?: string }> }) {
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

  let whereCondition: any = {
    lowongan: {
      dinasId: session.user.dinasId
    }
  };

  if (q) {
    const statusMatch = ['PENDING', 'REVIEW', 'DITERIMA', 'DITOLAK'].includes(q.toUpperCase())
      ? q.toUpperCase()
      : undefined;

    whereCondition.OR = [
      { user: { namaLengkap: { contains: q, mode: 'insensitive' } } },
      { user: { nik: { contains: q, mode: 'insensitive' } } },
      { user: { asalKampus: { contains: q, mode: 'insensitive' } } },
      { lowongan: { posisi: { contains: q, mode: 'insensitive' } } },
      ...(statusMatch ? [{ status: statusMatch }] : [])
    ];
  }

  const [totalCount, pendaftaranList, dinas, allPendaftaranExport] = await Promise.all([
    prisma.pendaftaran.count({ where: whereCondition }),
    prisma.pendaftaran.findMany({
      where: whereCondition,
      include: {
        user: true,
        lowongan: {
          include: {
            dinas: true
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit
    }),
    prisma.dinas.findUnique({
      where: { id: session.user.dinasId },
      select: { namaDinas: true }
    }),
    prisma.pendaftaran.findMany({
      where: whereCondition,
      include: {
        user: true,
        lowongan: {
          include: {
            dinas: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    })
  ]);

  const totalPages = Math.ceil(totalCount / limit);
  const dinasName = dinas?.namaDinas || "Instansi Pemerintah Kabupaten Bekasi";

  const exportHeaders = [
    "Nama Lengkap",
    "NIK",
    "Asal Kampus / Sekolah",
    "Jurusan",
    "Posisi Dilamar",
    "Status Berkas",
    "Periode Magang",
    "No. WhatsApp / HP",
    "Email",
    "Tanggal Mendaftar",
    "Catatan Dinas",
  ];

  const exportRows = allPendaftaranExport.map((p) => [
    p.user?.namaLengkap || "-",
    p.user?.nik || "-",
    p.user?.asalKampus || "-",
    p.user?.jurusan || "-",
    p.lowongan?.posisi || "-",
    p.status,
    p.tanggalMulai && p.tanggalSelesai
      ? `${new Date(p.tanggalMulai).toLocaleDateString("id-ID")} - ${new Date(p.tanggalSelesai).toLocaleDateString("id-ID")}`
      : "-",
    p.user?.noTelp || "-",
    p.user?.email || "-",
    new Date(p.createdAt).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }),
    p.catatanDinas || "-",
  ]);

  const countDiterima = allPendaftaranExport.filter((p) => p.status === "DITERIMA").length;
  const countReview = allPendaftaranExport.filter((p) => ["PENDING", "REVIEW"].includes(p.status)).length;
  const countSelesai = allPendaftaranExport.filter((p) => p.status === "SELESAI").length;
  const countDitolak = allPendaftaranExport.filter((p) => p.status === "DITOLAK").length;

  return (
    <div className="space-y-8 w-full max-w-none pb-10">
      <div className="flex flex-wrap items-center justify-between gap-4 w-full mb-2">
        <div className="text-left flex-1 min-w-[260px]">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight flex items-center gap-2 text-foreground">
            <FileText className="h-5 w-5 sm:h-6 sm:w-6 text-indigo-500 shrink-0" /> 
            <span>Pendaftar Masuk</span>
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Kelola permohonan magang dari pelamar (siswa/mahasiswa) yang mendaftar ke instansi Anda.
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto shrink-0">
          <ExportReportButtons
            title="Laporan Data Berkas Pendaftaran Magang"
            subtitle="Rekapitulasi berkas pelamar masuk, status verifikasi administrasi, dan alokasi divisi."
            dinasName={dinasName}
            filename={`laporan_pendaftar_${dinasName.toLowerCase().replace(/[^a-z0-9]/g, "_")}`}
            headers={exportHeaders}
            rows={exportRows}
            summaryStats={[
              { label: "Total Berkas", value: `${allPendaftaranExport.length} Orang` },
              { label: "Diterima (Aktif)", value: `${countDiterima} Orang` },
              { label: "Dalam Seleksi", value: `${countReview} Orang` },
              { label: "Selesai Magang", value: `${countSelesai} Orang` },
            ]}
          />
          {/* Real-time Client Search Form */}
          <div className="w-full sm:w-[260px] md:w-[300px]">
            <ClientSearch initialQuery={q} />
          </div>
        </div>
      </div>

      {pendaftaranList.length === 0 ? (
        <Card className="bg-card/50 border-dashed shadow-none rounded-3xl overflow-hidden">
          <CardContent className="p-16 flex flex-col items-center justify-center text-center">
            <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-4">
              <FileText className="h-10 w-10 text-muted-foreground" aria-hidden="true" />
            </div>
            <h2 className="text-xl font-bold text-foreground mb-2">Belum ada pendaftar</h2>
            <p className="text-muted-foreground max-w-md">
              Belum ada pendaftar untuk lowongan magang Anda saat ini.
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
        <h2 className="sr-only">Daftar Pendaftar Masuk</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {pendaftaranList.map((p) => (
            <Card key={p.id} className="bg-card/50 backdrop-blur-xl border-border/50 shadow-sm hover:shadow-md hover:border-indigo-500/30 transition-all duration-300 group overflow-hidden rounded-3xl flex flex-col">
              <div className="p-6 flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div className="p-3 bg-indigo-500/10 rounded-2xl text-indigo-700 dark:text-indigo-400 group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-300 shrink-0">
                    <User className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <span className={`px-2.5 py-1 text-[10px] font-bold rounded-full uppercase tracking-wider border shrink-0 ${
                    p.status === "PENDING" ? "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400" :
                    p.status === "REVIEW" ? "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400" :
                    p.status === "SELESAI" ? "bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-500/10 dark:text-purple-400" :
                    p.status === "DITERIMA" ? "bg-teal-100 text-teal-700 border-teal-200 dark:bg-teal-500/10 dark:text-teal-400" :
                    "bg-red-100 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-400"
                  }`}>
                    {p.status}
                  </span>
                </div>
                
                <h3 className="text-lg font-bold text-foreground mb-3 line-clamp-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                  {p.user.namaLengkap}
                </h3>
                
                <div className="space-y-2 text-sm text-muted-foreground mb-6 flex-1">
                  <p className="flex items-start gap-2">
                    <Briefcase className="w-4 h-4 text-foreground/40 shrink-0 mt-0.5" />
                    <span className="line-clamp-2">{p.lowongan.posisi}</span>
                  </p>
                  <p className="flex items-start gap-2">
                    <GraduationCap className="w-4 h-4 text-foreground/40 shrink-0 mt-0.5" />
                    <span className="line-clamp-1">{(p.user as any).jenjangPendidikan ? `${(p.user as any).jenjangPendidikan} • ` : ""}{p.user.asalKampus || "-"}</span>
                  </p>
                  {p.status === "DITERIMA" && p.tanggalMulai && p.tanggalSelesai && (
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/30 px-2.5 py-1.5 rounded-lg w-fit border border-teal-100 dark:border-teal-900/50 mt-2">
                      <Calendar className="w-3.5 h-3.5" />
                      {p.tanggalMulai.toLocaleDateString("id-ID", {day: 'numeric', month: 'short'})} — {p.tanggalSelesai.toLocaleDateString("id-ID", {day: 'numeric', month: 'short'})}
                    </div>
                  )}
                </div>

                <div className="mt-auto pt-4 border-t border-border/50">
                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    <a href={p.fileCv} target="_blank" rel="noreferrer" className="flex-1">
                      <Button variant="outline" size="sm" className="w-full h-8 gap-1.5 text-[11px]" type="button">
                        <Download className="h-3.5 w-3.5" /> CV
                      </Button>
                    </a>
                    <a href={p.fileSuratKampus} target="_blank" rel="noreferrer" className="flex-1">
                      <Button variant="outline" size="sm" className="w-full h-8 gap-1.5 text-[11px]" type="button">
                        <Download className="h-3.5 w-3.5" /> Surat
                      </Button>
                    </a>
                    {p.fileKtp && (
                      <a href={p.fileKtp} target="_blank" rel="noreferrer" className="flex-1">
                        <Button variant="outline" size="sm" className="w-full h-8 gap-1.5 text-[11px]" type="button">
                          <Download className="h-3.5 w-3.5" /> KTP
                        </Button>
                      </a>
                    )}
                    {p.fileKtm && (
                      <a href={p.fileKtm} target="_blank" rel="noreferrer" className="flex-1">
                        <Button variant="outline" size="sm" className="w-full h-8 gap-1.5 text-[11px]" type="button">
                          <Download className="h-3.5 w-3.5" /> KTM
                        </Button>
                      </a>
                    )}
                  </div>
                  
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                      {/* Only show Proses for statuses that can still be processed */}
                      {["PENDING", "REVIEW", "DITERIMA"].includes(p.status) && (
                        <div className="flex-1">
                          <ProsesModal 
                            pendaftaranId={p.id} 
                            currentStatus={p.status} 
                            currentCatatan={p.catatanDinas} 
                          />
                        </div>
                      )}
                      {(p.status === "DITERIMA" || p.status === "SELESAI") && (
                        <div className="flex-1">
                          <SelesaiMagangBtn pendaftaranId={p.id} statusPendaftaran={p.status} />
                        </div>
                      )}
                    </div>

                    {p.status === "DITERIMA" && (
                      <div className="flex items-center gap-2">
                        <div className="flex-1">
                          <IdCardModal
                            student={{
                              id: p.user.id,
                              namaLengkap: p.user.namaLengkap,
                              email: p.user.email,
                              nik: p.user.nik,
                              asalKampus: p.user.asalKampus,
                              jurusan: p.user.jurusan,
                              jenjangPendidikan: (p.user as any).jenjangPendidikan,
                              noTelp: p.user.noTelp,
                              fotoProfile: p.user.fotoProfile,
                              statusMagang: (p.user as any).statusMagang,
                              dinasName: p.lowongan.dinas?.namaDinas || dinasName,
                              posisi: p.lowongan.posisi,
                              tanggalMulai: p.tanggalMulai ? p.tanggalMulai.toISOString() : null,
                              tanggalSelesai: p.tanggalSelesai ? p.tanggalSelesai.toISOString() : null,
                            }}
                          />
                        </div>
                        <div className="flex-1">
                          <AdminPindahDivisiModal
                            pendaftaranId={p.id}
                            currentLowonganId={p.lowonganId}
                            currentLowonganName={p.lowongan.posisi}
                            dinasId={p.lowongan.dinasId}
                            dinasName={p.lowongan.dinas?.namaDinas || "Instansi"}
                            mahasiswaName={p.user.namaLengkap || "Peserta"}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
        </>
      )}

      {totalPages > 1 && (
        <PaginationControls currentPage={page} totalPages={totalPages} />
      )}
    </div>
  );
}
