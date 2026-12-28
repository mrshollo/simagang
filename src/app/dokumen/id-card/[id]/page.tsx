import prisma from "@/lib/prisma";
import { notFound, redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { IdCardFront, IdCardBack } from "@/components/id-card-view";
import PrintButton from "@/components/PrintButton";
import Link from "next/link";
import { ArrowLeft, Printer, Info, CheckCircle2 } from "lucide-react";
import { AutoPrintTrigger } from "./auto-print-trigger";

export default async function IdCardPage(props: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ print?: string }>;
}) {
  const params = await props.params;
  const searchParams = await props.searchParams;

  const session = await getServerSession(authOptions);
  if (!session) {
    redirect("/login");
  }

  const [student, config] = await Promise.all([
    prisma.user.findUnique({
      where: { id: params.id },
      select: {
        id: true,
        role: true,
        namaLengkap: true,
        nik: true,
        fotoProfile: true,
        asalKampus: true,
        jurusan: true,
        jenjangPendidikan: true,
        noTelp: true,
        statusMagang: true,
        dinasId: true,
        dinas: {
          select: { namaDinas: true }
        },
        pendaftaran: {
          where: { status: "DITERIMA" },
          select: {
            tanggalMulai: true,
            tanggalSelesai: true,
            lowongan: {
              select: {
                posisi: true,
                dinasId: true,
                dinas: { select: { namaDinas: true } }
              }
            }
          },
          orderBy: { createdAt: "desc" },
          take: 1
        }
      }
    }),
    prisma.systemConfig.findFirst()
  ]);

  if (!student || student.role !== "MAHASISWA") {
    notFound();
  }

  const acceptedRegistration = student.pendaftaran[0] || null;

  // Otorisasi ketat: SUPER_ADMIN/ADMIN_KESBANGPOL semua dinas, ADMIN_DINAS hanya dinasnya sendiri, MAHASISWA hanya miliknya sendiri
  const role = String(session.user.role || "");
  const isGlobalAdmin = role === "SUPER_ADMIN" || role === "ADMIN_KESBANGPOL";
  const isOwnDinasAdmin =
    role === "ADMIN_DINAS" &&
    Boolean(session.user.dinasId) &&
    (acceptedRegistration?.lowongan.dinasId === session.user.dinasId ||
      student.dinasId === session.user.dinasId);
  if (!isGlobalAdmin && !isOwnDinasAdmin && student.id !== session.user.id) {
    notFound();
  }
  const dinasName = acceptedRegistration?.lowongan.dinas.namaDinas || student.dinas?.namaDinas || "Pemerintah Kabupaten Bekasi";
  const posisi = acceptedRegistration?.lowongan.posisi || null;

  const cardData = {
    id: student.id,
    namaLengkap: student.namaLengkap || "Peserta Magang",
    nik: student.nik,
    fotoProfile: student.fotoProfile,
    asalKampus: student.asalKampus,
    jurusan: student.jurusan,
    jenjangPendidikan: student.jenjangPendidikan,
    noTelp: student.noTelp,
    statusMagang: student.statusMagang,
    dinasName: dinasName,
    posisi: posisi,
    tanggalMulai: acceptedRegistration?.tanggalMulai,
    tanggalSelesai: acceptedRegistration?.tanggalSelesai,
  };

  const shouldAutoPrint = searchParams?.print === "true";

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 py-8 px-4 font-sans print:bg-white print:p-0 print:m-0 print:min-h-0">
      {/* Auto print trigger if query param ?print=true */}
      {shouldAutoPrint && <AutoPrintTrigger />}

      {/* Screen Toolbar */}
      <div className="max-w-4xl mx-auto mb-6 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 bg-card/80 backdrop-blur-md p-4 rounded-2xl border border-border/60 shadow-sm">
          <Link
            href={session.user.role === "SUPER_ADMIN" ? "/super-admin/users/mahasiswa" : "/mahasiswa/pendaftaran"}
            className="inline-flex items-center gap-2 text-xs font-bold text-foreground hover:text-emerald-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Kembali ke Dashboard
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href={`/verifikasi/peserta/${student.id}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-teal-200 bg-teal-50 text-teal-700 hover:bg-teal-100 text-xs font-semibold dark:bg-teal-950/40 dark:text-teal-300 dark:border-teal-800 transition-colors"
              title="Lihat tampilan saat QR Code discan"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" /> Cek Verifikasi Web
            </Link>
            <PrintButton />
          </div>
        </div>

        {/* Guidance Alert on Screen */}
        <div className="mt-3 p-3.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-xs text-emerald-800 dark:text-emerald-300 flex items-start gap-2.5">
          <Info className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
          <div className="leading-relaxed">
            <strong>Petunjuk Cetak:</strong> Dokumen ini telah diformat khusus untuk mencetak sisi depan & belakang ID Card secara presisi pada kertas A4 / PVC card. Pastikan pengaturan cetak memilih <strong>"Background Graphics / Grafis Latar Belakang" = Aktif</strong> dan skala <strong>100%</strong>.
          </div>
        </div>
      </div>

      {/* Print Sheet Container (Centered on Screen & Print A4) */}
      <div className="max-w-4xl mx-auto flex flex-col items-center">
        {/* Print Styles Sheet */}
        <style dangerouslySetInnerHTML={{ __html: `
          @media print {
            @page {
              size: A4 portrait;
              margin: 10mm;
            }
            body {
              background: #ffffff !important;
              color: #000000 !important;
              margin: 0 !important;
              padding: 0 !important;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            .print\\:hidden, header, nav, footer {
              display: none !important;
            }
            .print-sheet {
              display: flex !important;
              flex-direction: row !important;
              justify-content: center !important;
              align-items: flex-start !important;
              gap: 10mm !important;
              margin: 20mm auto !important;
              padding: 0 !important;
              box-shadow: none !important;
              border: none !important;
              width: 100% !important;
              background: transparent !important;
            }
            .card-wrapper {
              page-break-inside: avoid !important;
              break-inside: avoid !important;
            }
            .cut-guide-text {
              display: block !important;
            }
          }
        `}} />

        <div className="print-sheet flex flex-col md:flex-row items-center justify-center gap-8 md:gap-12 p-6 md:p-8 bg-card/60 backdrop-blur-xl rounded-3xl border border-border/50 shadow-xl print:shadow-none print:border-none print:p-0 print:m-0 print:bg-transparent">
          {/* Front Side */}
          <div className="card-wrapper flex flex-col items-center">
            <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3 print:hidden">
              Tampak Depan (Front)
            </span>
            <div className="relative group">
              <IdCardFront data={cardData} />
            </div>
            <span className="cut-guide-text text-[9px] text-muted-foreground mt-2 hidden print:block text-center">
              ✂ Garis Potong Depan
            </span>
          </div>

          {/* Back Side */}
          <div className="card-wrapper flex flex-col items-center">
            <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3 print:hidden">
              Tampak Belakang (Back)
            </span>
            <div className="relative group">
              <IdCardBack data={cardData} />
            </div>
            <span className="cut-guide-text text-[9px] text-muted-foreground mt-2 hidden print:block text-center">
              ✂ Garis Potong Belakang
            </span>
          </div>
        </div>

        {/* Bottom Screen Notice */}
        <div className="mt-6 text-center text-xs text-muted-foreground print:hidden">
          Pemerintah Kabupaten Bekasi • Sistem Informasi Magang Daerah (SIMAGANG) © 2026
        </div>
      </div>
    </div>
  );
}
