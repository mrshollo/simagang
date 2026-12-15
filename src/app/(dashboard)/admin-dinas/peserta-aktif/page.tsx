import { Card, CardContent } from "@/components/ui/card";
import { GraduationCap, Briefcase, Calendar, Phone, Mail, Building, CreditCard, Download, Search, CheckCircle2, UserCheck, Clock, ArrowRightLeft } from "lucide-react";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { IdCardModal } from "@/components/id-card-modal";
import { AdminPindahDivisiModal } from "@/components/admin-pindah-divisi-modal";
import { SelesaiMagangBtn } from "../pendaftaran/selesai-magang-btn";
import { ClientSearch } from "../../mahasiswa/pendaftaran/client-search";
import { PaginationControls } from "@/components/pagination-controls";
import { ExportReportButtons } from "@/components/export-report-buttons";

export default async function PesertaMagangAktifPage(props: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const session = await getServerSession(authOptions);

  if (!session || !["ADMIN_DINAS", "ADMIN_KESBANGPOL"].includes(session.user.role) || !session.user.dinasId) {
    redirect("/login");
  }

  const searchParams = await props.searchParams;
  const rawQ = searchParams?.q || "";
  const q = rawQ.substring(0, 50);

  const page = Math.max(1, parseInt(searchParams?.page || "1") || 1);
  const limit = 8;
  const skip = (page - 1) * limit;

  // Kondisi pencarian khusus peserta aktif di dinas terkait
  const baseWhere: any = {
    status: "DITERIMA",
    lowongan: {
      dinasId: session.user.dinasId,
    },
  };

  if (q) {
    baseWhere.OR = [
      { user: { namaLengkap: { contains: q, mode: "insensitive" } } },
      { user: { nik: { contains: q, mode: "insensitive" } } },
      { user: { asalKampus: { contains: q, mode: "insensitive" } } },
      { user: { jurusan: { contains: q, mode: "insensitive" } } },
      { lowongan: { posisi: { contains: q, mode: "insensitive" } } },
    ];
  }

  const [totalCount, pesertaList, dinas, allPesertaExport] = await Promise.all([
    prisma.pendaftaran.count({ where: baseWhere }),
    prisma.pendaftaran.findMany({
      where: baseWhere,
      include: {
        user: true,
        lowongan: {
          include: {
            dinas: true,
          },
        },
      },
      orderBy: { tanggalMulai: "asc" },
      skip,
      take: limit,
    }),
    prisma.dinas.findUnique({
      where: { id: session.user.dinasId },
      select: { namaDinas: true, kodeInstansi: true },
    }),
    prisma.pendaftaran.findMany({
      where: baseWhere,
      include: {
        user: true,
        lowongan: {
          include: {
            dinas: true,
          },
        },
      },
      orderBy: { tanggalMulai: "asc" },
    }),
  ]);

  const totalPages = Math.ceil(totalCount / limit);
  const dinasName = dinas?.namaDinas || "Instansi Pemerintah Kabupaten Bekasi";

  // Statistik agregat
  const totalAktif = allPesertaExport.length;
  const uniqueKampus = new Set(allPesertaExport.map((p) => p.user?.asalKampus).filter(Boolean)).size;
  const uniqueDivisi = new Set(allPesertaExport.map((p) => p.lowongan?.posisi).filter(Boolean)).size;
  const fotoLengkapCount = allPesertaExport.filter((p) => Boolean(p.user?.fotoProfile)).length;

  const exportHeaders = [
    "Nama Lengkap",
    "NIK",
    "Jenjang",
    "Asal Kampus / Sekolah",
    "Jurusan / Program Studi",
    "Unit Kerja / Penempatan",
    "Periode Magang",
    "No. HP / WhatsApp",
    "Email Mahasiswa",
    "Status Foto ID Card",
  ];

  const exportRows = allPesertaExport.map((item) => {
    let periodeStr = "-";
    if (item.tanggalMulai && item.tanggalSelesai) {
      const tglMulai = new Date(item.tanggalMulai).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
      const tglSelesai = new Date(item.tanggalSelesai).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
      periodeStr = `${tglMulai} s/d ${tglSelesai}`;
    }

    return [
      item.user?.namaLengkap || "-",
      item.user?.nik || "-",
      item.user?.jenjangPendidikan || "S1",
      item.user?.asalKampus || "-",
      item.user?.jurusan || "-",
      item.lowongan?.posisi || "-",
      periodeStr,
      item.user?.noTelp || "-",
      item.user?.email || "-",
      item.user?.fotoProfile ? "Ada Foto" : "Belum Ada",
    ];
  });

  return (
    <div className="space-y-8 w-full max-w-none pb-12">
      {/* Header & Export Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 w-full">
        <div className="text-left flex-1 min-w-[280px]">
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 text-[11px] font-bold uppercase tracking-wider">
              Monitoring Aktif
            </span>
            <span className="text-xs text-muted-foreground">• {dinasName}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight flex items-center gap-2.5 text-foreground">
            <GraduationCap className="h-6 w-6 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>Peserta Magang Aktif</span>
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Pantau kehadiran, periode penugasan, dan cetak Kartu Tanda Peserta Magang (ID Card) resmi.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto shrink-0">
          <ExportReportButtons
            title="Laporan Data Peserta Magang Aktif"
            subtitle="Daftar peserta magang aktif bertugas, unit penempatan, serta masa penugasan di instansi."
            dinasName={dinasName}
            filename={`peserta_magang_aktif_${dinasName.toLowerCase().replace(/[^a-z0-9]/g, "_")}`}
            headers={exportHeaders}
            rows={exportRows}
            summaryStats={[
              { label: "Peserta Aktif", value: `${totalAktif} Orang` },
              { label: "Kampus Terlibat", value: `${uniqueKampus} Instansi` },
              { label: "Formasi Divisi", value: `${uniqueDivisi} Unit` },
              { label: "ID Card Lengkap", value: `${fotoLengkapCount} / ${totalAktif}` },
            ]}
          />
          <div className="w-full sm:w-[260px] md:w-[300px]">
            <ClientSearch initialQuery={q} />
          </div>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-card/60 backdrop-blur-xl border border-border/60 shadow-sm flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Total Aktif</p>
            <p className="text-xl font-black text-foreground">{totalAktif} <span className="text-xs font-normal text-muted-foreground">Orang</span></p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-card/60 backdrop-blur-xl border border-border/60 shadow-sm flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
            <Building className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Asal Kampus</p>
            <p className="text-xl font-black text-foreground">{uniqueKampus} <span className="text-xs font-normal text-muted-foreground">Institusi</span></p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-card/60 backdrop-blur-xl border border-border/60 shadow-sm flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
            <Briefcase className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Formasi Divisi</p>
            <p className="text-xl font-black text-foreground">{uniqueDivisi} <span className="text-xs font-normal text-muted-foreground">Unit Kerja</span></p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-card/60 backdrop-blur-xl border border-border/60 shadow-sm flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
            <CreditCard className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Foto ID Card</p>
            <p className="text-xl font-black text-foreground">{fotoLengkapCount} <span className="text-xs font-normal text-muted-foreground">/ {totalAktif}</span></p>
          </div>
        </div>
      </div>

      {/* Interns Grid */}
      {pesertaList.length === 0 ? (
        <Card className="bg-card/50 border-dashed shadow-none rounded-3xl overflow-hidden">
          <CardContent className="p-16 flex flex-col items-center justify-center text-center">
            <div className="w-20 h-20 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center mb-4">
              <GraduationCap className="h-10 w-10 text-emerald-600" />
            </div>
            <h3 className="text-xl font-bold text-foreground mb-2">
              {q ? "Peserta Tidak Ditemukan" : "Belum Ada Peserta Magang Aktif"}
            </h3>
            <p className="text-muted-foreground max-w-md text-xs sm:text-sm">
              {q
                ? `Tidak ada data peserta magang aktif yang sesuai dengan pencarian "${q}". Silakan periksa kembali kata kunci.`
                : "Saat ini belum ada pelamar yang diterima dan aktif magang. Pendaftar yang telah disetujui (DITERIMA) akan otomatis tampil di halaman ini."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {pesertaList.map((p) => {
            const now = new Date();
            let periodBadge = null;
            if (p.tanggalMulai && p.tanggalSelesai) {
              const diffTime = new Date(p.tanggalSelesai).getTime() - now.getTime();
              const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
              if (diffDays > 0) {
                periodBadge = (
                  <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 text-[10px] font-bold">
                    Sisa {diffDays} Hari
                  </span>
                );
              } else {
                periodBadge = (
                  <span className="px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20 text-[10px] font-bold">
                    Masa Berakhir
                  </span>
                );
              }
            }

            return (
              <Card
                key={p.id}
                className="bg-card/60 backdrop-blur-xl border-border/60 shadow-sm hover:shadow-md hover:border-emerald-500/30 transition-all duration-300 group overflow-hidden rounded-3xl flex flex-col"
              >
                <div className="p-6 flex-1 flex flex-col">
                  {/* Top intern profile bar */}
                  <div className="flex items-start gap-3.5 mb-4">
                    {/* Intern Photo Frame */}
                    <div className="relative w-14 h-14 rounded-2xl overflow-hidden bg-muted border-2 border-emerald-500/30 shrink-0 shadow-sm group-hover:border-emerald-500/60 transition-colors">
                      {p.user?.fotoProfile ? (
                        <Image
                          src={p.user.fotoProfile}
                          alt={p.user.namaLengkap}
                          fill
                          className="object-cover object-top"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-tr from-emerald-500 to-teal-600 text-white font-extrabold text-base">
                          {p.user.namaLengkap.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-black text-[10px] tracking-wider uppercase border border-emerald-500/20">
                          Aktif Magang
                        </span>
                        {periodBadge}
                      </div>

                      <h4 className="text-base font-extrabold text-foreground truncate mt-1 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                        {p.user.namaLengkap}
                      </h4>
                      <p className="text-[11px] text-muted-foreground truncate">
                        NIK: {p.user.nik || "-"}
                      </p>
                    </div>
                  </div>

                  {/* Placement & Academic Info */}
                  <div className="space-y-2.5 text-xs text-muted-foreground mb-5 flex-1 bg-muted/20 p-3.5 rounded-2xl border border-border/40">
                    <div className="flex items-start gap-2">
                      <Briefcase className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <span className="text-[10px] uppercase font-bold text-muted-foreground/70 block">Penempatan Unit</span>
                        <span className="font-semibold text-foreground line-clamp-1">{p.lowongan.posisi}</span>
                      </div>
                    </div>

                    <div className="flex items-start gap-2">
                      <GraduationCap className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <span className="text-[10px] uppercase font-bold text-muted-foreground/70 block">Institusi Pendidikan</span>
                        <span className="font-semibold text-foreground line-clamp-1">
                          {p.user.jenjangPendidikan ? `${p.user.jenjangPendidikan} • ` : ""}
                          {p.user.asalKampus || "-"}
                        </span>
                        {p.user.jurusan && (
                          <span className="text-[11px] text-muted-foreground block truncate">
                            Jurusan: {p.user.jurusan}
                          </span>
                        )}
                      </div>
                    </div>

                    {p.tanggalMulai && p.tanggalSelesai && (
                      <div className="flex items-start gap-2 pt-1 border-t border-border/40">
                        <Calendar className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <span className="text-[10px] uppercase font-bold text-muted-foreground/70 block">Durasi Masa Magang</span>
                          <span className="font-semibold text-foreground text-[11px]">
                            {new Date(p.tanggalMulai).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })} — {new Date(p.tanggalSelesai).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Documents & File Badges */}
                  <div className="flex flex-wrap items-center gap-1.5 mb-4">
                    <a href={p.fileCv} target="_blank" rel="noreferrer" className="flex-1">
                      <Button variant="outline" size="sm" className="w-full h-7 gap-1 text-[10px]" type="button">
                        <Download className="h-3 w-3" /> CV
                      </Button>
                    </a>
                    <a href={p.fileSuratKampus} target="_blank" rel="noreferrer" className="flex-1">
                      <Button variant="outline" size="sm" className="w-full h-7 gap-1 text-[10px]" type="button">
                        <Download className="h-3 w-3" /> Surat
                      </Button>
                    </a>
                    {p.fileKtp && (
                      <a href={p.fileKtp} target="_blank" rel="noreferrer" className="flex-1">
                        <Button variant="outline" size="sm" className="w-full h-7 gap-1 text-[10px]" type="button">
                          <Download className="h-3 w-3" /> KTP
                        </Button>
                      </a>
                    )}
                    {p.fileKtm && (
                      <a href={p.fileKtm} target="_blank" rel="noreferrer" className="flex-1">
                        <Button variant="outline" size="sm" className="w-full h-7 gap-1 text-[10px]" type="button">
                          <Download className="h-3 w-3" /> KTM
                        </Button>
                      </a>
                    )}
                  </div>

                  {/* Action Buttons: ID Card + Pindah Divisi + Selesai Magang */}
                  <div className="mt-auto pt-3 border-t border-border/50 flex flex-col gap-2">
                    <div className="w-full">
                      <IdCardModal
                        student={{
                          id: p.user.id,
                          namaLengkap: p.user.namaLengkap,
                          email: p.user.email,
                          nik: p.user.nik,
                          asalKampus: p.user.asalKampus,
                          jurusan: p.user.jurusan,
                          jenjangPendidikan: p.user.jenjangPendidikan,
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

                    <div className="flex items-center gap-2">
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
                      <div className="flex-1">
                        <SelesaiMagangBtn pendaftaranId={p.id} statusPendaftaran={p.status} />
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {totalPages > 1 && (
        <PaginationControls currentPage={page} totalPages={totalPages} />
      )}
    </div>
  );
}
