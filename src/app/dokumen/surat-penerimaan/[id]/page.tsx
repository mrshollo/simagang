import prisma from "@/lib/prisma";
import { notFound } from "next/navigation";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import Image from "next/image";
import PrintButton from "@/components/PrintButton";

export default async function SuratPenerimaanPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;

  const session = await getServerSession(authOptions);
  if (!session) {
    redirect("/login");
  }

  const [pendaftaran, config] = await Promise.all([
    prisma.pendaftaran.findUnique({
      where: { id: params.id },
      include: {
        user: {
          select: {
            id: true,
            namaLengkap: true,
            asalKampus: true,
            jurusan: true,
            jenjangPendidikan: true,
          }
        },
        lowongan: {
          include: {
            dinas: true
          }
        }
      }
    }),
    prisma.systemConfig.findFirst()
  ]);

  if (!pendaftaran || pendaftaran.status !== "DITERIMA") {
    notFound();
  }

  // Otorisasi ketat: SUPER_ADMIN/ADMIN_KESBANGPOL semua dinas, ADMIN_DINAS hanya dinasnya sendiri, MAHASISWA hanya miliknya sendiri
  const role = String(session.user.role || "");
  const isGlobalAdmin = role === "SUPER_ADMIN" || role === "ADMIN_KESBANGPOL";
  const isOwnDinasAdmin =
    role === "ADMIN_DINAS" &&
    Boolean(session.user.dinasId) &&
    pendaftaran.lowongan.dinasId === session.user.dinasId;
  if (!isGlobalAdmin && !isOwnDinasAdmin && pendaftaran.userId !== session.user.id) {
    notFound();
  }


  // Hitung nomor urut surat berdasarkan urutan pendaftaran yang diterima
  const urutan = await prisma.pendaftaran.count({
    where: {
      status: "DITERIMA",
      createdAt: {
        lte: pendaftaran.createdAt
      }
    }
  });
  const nomorSurat = urutan.toString().padStart(3, '0');

  const tanggalMulai = pendaftaran.tanggalMulai ? pendaftaran.tanggalMulai.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : "-";
  const tanggalSelesai = pendaftaran.tanggalSelesai ? pendaftaran.tanggalSelesai.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : "-";

  let tglString = "Invalid Date";
  let d = new Date();
  try {
    d = pendaftaran.createdAt ? new Date(pendaftaran.createdAt) : new Date();
    if (isNaN(d.getTime())) d = new Date();
    tglString = d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  } catch (e) {
    d = new Date();
    tglString = d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  // Format Nomor Surat
  let finalNomorSurat = `800 / SIMAGANG-${nomorSurat} / ${d.getFullYear()}`;
  const dinas = pendaftaran.lowongan.dinas;
  if (dinas?.formatNomorSurat) {
    const ROMAN_MONTHS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
    finalNomorSurat = dinas.formatNomorSurat
      .replace(/{no}/g, nomorSurat)
      .replace(/{kode}/g, dinas.kodeInstansi || "KODE")
      .replace(/{tahun}/g, d.getFullYear().toString())
      .replace(/{bulan}/g, ROMAN_MONTHS[d.getMonth()]);
  }

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4 text-black print:bg-white print:p-0" style={{ fontFamily: "'Times New Roman', Times, serif" }}>
      <PrintButton targetId="surat-content" filename={`Surat_Penerimaan_${pendaftaran.user.namaLengkap.replace(/\s+/g, '_')}.pdf`} />
      <div id="surat-content" className="bg-white shadow-2xl rounded-sm w-[210mm] min-h-[297mm] p-[15mm] md:p-[20mm] mx-auto relative print:shadow-none print:m-0 box-border shrink-0">
        {/* Header */}
        <div className="border-b-[3px] border-black pb-1 mb-[2px]">
          <div className="flex items-center pb-4">
            <div className="w-24 h-24 shrink-0 flex items-center justify-center mr-6">
              {config?.appLogo ? (
                <img src={config.appLogo} alt="Logo" className="max-w-full max-h-full object-contain" />
              ) : null}
            </div>
            <div className="text-center flex-1">
              <h1 className="text-xl font-bold uppercase tracking-wider mb-1">Pemerintah Kabupaten Bekasi</h1>
              <h2 className="text-xl md:text-2xl font-bold uppercase tracking-wide mb-1">{pendaftaran.lowongan.dinas.namaDinas}</h2>
              <p className="text-xs md:text-sm">Kompleks Perkantoran Pemerintah Kabupaten Bekasi, Desa Sukamahi, Kec. Cikarang Pusat</p>
            </div>
          </div>
        </div>
        <div className="border-b-[1px] border-black mb-6 w-full h-0"></div>

        {/* Content */}
        <div className="space-y-4 text-justify leading-relaxed text-sm md:text-base">
          <div className="flex justify-between items-start">
            <div>
              <p>Nomor: {finalNomorSurat}</p>
              <p>Lampiran: -</p>
              <p>Perihal: <strong>Penerimaan Mahasiswa Magang</strong></p>
            </div>
            <div className="text-right">
              <p>Bekasi, {tglString}</p>
            </div>
          </div>

          <div className="mt-8">
            <p>Kepada Yth.,</p>
            <p><strong>Kepala Badan Kesatuan Bangsa dan Politik</strong></p>
            <p>Kabupaten Bekasi</p>
            <p>di - Tempat</p>
          </div>

          <div className="mt-6 indent-8">
            <p>
              Menindaklanjuti permohonan magang melalui portal SIMAGANG Kabupaten Bekasi, dengan ini kami sampaikan bahwa:
            </p>
          </div>

          <table className="w-full mt-2 mb-4 ml-8">
            <tbody>
              <tr>
                <td className="w-48 py-1">Nama</td>
                <td className="w-4 py-1">:</td>
                <td className="font-semibold">{pendaftaran.user.namaLengkap}</td>
              </tr>
              <tr>
                <td className="w-48 py-1">Asal Kampus / Sekolah</td>
                <td className="w-4 py-1">:</td>
                <td className="font-semibold">{pendaftaran.user.asalKampus || "-"}</td>
              </tr>
              <tr>
                <td className="w-48 py-1">Jenjang Pendidikan</td>
                <td className="w-4 py-1">:</td>
                <td className="font-semibold">{(pendaftaran.user as any).jenjangPendidikan || "S1"}</td>
              </tr>
              <tr>
                <td className="w-48 py-1">Jurusan / Program Keahlian</td>
                <td className="w-4 py-1">:</td>
                <td className="font-semibold">{pendaftaran.user.jurusan || "-"}</td>
              </tr>
              <tr>
                <td className="w-48 py-1">Posisi Diterima</td>
                <td className="w-4 py-1">:</td>
                <td className="font-semibold">{pendaftaran.lowongan.posisi}</td>
              </tr>
            </tbody>
          </table>

          <div className="indent-8">
            <p>
              Telah <strong>DITERIMA</strong> untuk melaksanakan kegiatan magang/Praktik Kerja Lapangan (PKL) pada instansi <strong>{pendaftaran.lowongan.dinas.namaDinas}</strong> Pemerintah Kabupaten Bekasi.
            </p>
            <p className="mt-3">
              Kegiatan magang tersebut akan dilaksanakan mulai tanggal <strong>{tanggalMulai}</strong> sampai dengan <strong>{tanggalSelesai}</strong>. Kami mohon agar dapat diterbitkan Surat Pengantar Magang / Perizinan dari Badan Kesatuan Bangsa dan Politik.
            </p>
            <p className="mt-3">
              Demikian surat penerimaan ini kami sampaikan. Atas perhatian dan kerjasamanya, kami ucapkan terima kasih.
            </p>
          </div>
        </div>

        {/* Footer / Signature */}
        <div className="mt-12 flex justify-end">
          <div className="text-center w-72 relative">
            <p className="mb-20 font-bold">{pendaftaran.lowongan.dinas.jabatanKepalaDinas || "Kepala Instansi / Pejabat Berwenang"}</p>
            
            {/* Stamp/Signature simulation */}
            <div className="absolute opacity-20 pointer-events-none transform -rotate-12 top-10 left-4">
              <div className="border-4 border-blue-600 rounded-full w-28 h-28 flex items-center justify-center p-2">
                <div className="border-2 border-blue-600 rounded-full w-full h-full flex flex-col items-center justify-center text-[7px] text-blue-800 font-bold text-center">
                  <span>PEMERINTAH</span>
                  <span>KAB. BEKASI</span>
                  <span>SIMAGANG</span>
                  <span>TERVERIFIKASI</span>
                </div>
              </div>
            </div>

            <p className="font-bold underline uppercase text-[15px]">{pendaftaran.lowongan.dinas.namaKepalaDinas || "SIMAGANG OTOMATIS"}</p>
            <p className="text-[14px]">{pendaftaran.lowongan.dinas.pangkatKepalaDinas || ""}</p>
            <p className="text-[14px]">{pendaftaran.lowongan.dinas.nipKepalaDinas ? `NIP. ${pendaftaran.lowongan.dinas.nipKepalaDinas}` : "Terverifikasi secara digital"}</p>
          </div>
        </div>
        
        {/* Verification badge */}
        <div className="absolute bottom-8 left-12 text-xs text-gray-400">
          * Dokumen ini digenerate otomatis oleh Sistem SIMAGANG Pemkab Bekasi.
          <br/>
          * Berlaku sah tanpa tanda tangan fisik. (ID: {pendaftaran.id})
        </div>
      </div>
    </div>
  );
}
