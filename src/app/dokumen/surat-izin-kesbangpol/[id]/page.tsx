import prisma from "@/lib/prisma";
import { notFound } from "next/navigation";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import PrintButton from "@/components/PrintButton";

export default async function SuratIzinKesbangpolPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;

  const session = await getServerSession(authOptions);
  if (!session) {
    redirect("/login");
  }

  const [pendaftaran, config, kesbangpol] = await Promise.all([
    prisma.pendaftaran.findUnique({
      where: { id: params.id },
      include: {
        user: {
          select: {
            id: true,
            namaLengkap: true,
            nik: true,
            asalKampus: true,
            jurusan: true,
            jenjangPendidikan: true,
            noTelp: true,
            email: true,
          }
        },
        lowongan: {
          include: {
            dinas: true
          }
        }
      }
    }),
    prisma.systemConfig.findFirst(),
    prisma.dinas.findFirst({
      where: { namaDinas: { contains: "Kesatuan Bangsa", mode: "insensitive" } }
    })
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


  // Hitung nomor urut surat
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

  // Format Nomor Surat Penerimaan
  let finalNomorSurat = `800 / SIMAGANG-${nomorSurat} / ${d.getFullYear()}`;
  const dinas = pendaftaran.lowongan.dinas;
  const ROMAN_MONTHS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
  
  if (dinas?.formatNomorSurat) {
    finalNomorSurat = dinas.formatNomorSurat
      .replace(/{no}/g, nomorSurat)
      .replace(/{kode}/g, dinas.kodeInstansi || "KODE")
      .replace(/{tahun}/g, d.getFullYear().toString())
      .replace(/{bulan}/g, ROMAN_MONTHS[d.getMonth()]);
  }

  // Format Nomor Surat Kesbangpol
  let nomorSuratKesbangpol = `400.14.5.4/552/BAKESBANGPOL/VIII/${d.getFullYear()}`;
  if (kesbangpol?.formatNomorSurat) {
    nomorSuratKesbangpol = kesbangpol.formatNomorSurat
      .replace(/{no}/g, nomorSurat)
      .replace(/{kode}/g, kesbangpol.kodeInstansi || "BAKESBANGPOL")
      .replace(/{tahun}/g, d.getFullYear().toString())
      .replace(/{bulan}/g, ROMAN_MONTHS[d.getMonth()]);
  }

  // Deteksi Dinamis Jenjang Pendidikan (SMK / D3 / D4 / S1)
  const asalSekolah = (pendaftaran.user.asalKampus || "").toLowerCase();
  const rawJenjang = (pendaftaran.user as any).jenjangPendidikan;
  const isSmkByName = asalSekolah.includes("smk") || asalSekolah.includes("sma") || asalSekolah.includes("kejuruan");
  const jenjang = rawJenjang ? rawJenjang : (isSmkByName ? "SMK" : "S1");
  const isSMK = jenjang.toUpperCase().includes("SMK");

  const namaKegiatan = isSMK ? "Praktik Kerja Lapangan (PKL)" : "Kerja Praktek";
  const labelId = isSMK ? "NISN / NIK" : "NIM / NIK";
  const labelJurusan = isSMK ? "KOMPETENSI KEAHLIAN" : "PROGRAM STUDI";

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4 text-black print:bg-white print:p-0" style={{ fontFamily: "Arial, Helvetica, sans-serif" }}>
      <PrintButton targetId="surat-content" filename={`Surat_Keterangan_Magang_Kesbangpol_${pendaftaran.user.namaLengkap.replace(/\s+/g, '_')}.pdf`} />
      <div id="surat-content" className="bg-white shadow-2xl rounded-sm w-[210mm] min-h-[297mm] p-[15mm] md:p-[20mm] mx-auto relative print:shadow-none print:m-0 box-border shrink-0">
        {/* Header - Kesbangpol */}
        <div className="border-b-[3px] border-black pb-1 mb-[2px]">
          <div className="flex items-center pb-2">
            <div className="w-24 h-28 shrink-0 flex items-center justify-center mr-6">
              {config?.appLogo ? (
                <img src={config.appLogo} alt="Logo" className="max-w-full max-h-full object-contain" />
              ) : null}
            </div>
            <div className="flex-1 text-center font-bold">
              <h1 className="text-[14px] uppercase">PEMERINTAH KABUPATEN BEKASI</h1>
              <h2 className="text-[16px] uppercase tracking-wide">BADAN KESATUAN BANGSA DAN POLITIK</h2>
              <p className="text-[9px] font-normal leading-tight mt-0.5">
                Komplek Perkantoran Pemda Kabupaten Bekasi<br/>
                Desa Sukamahi Kecamatan Cikarang Pusat<br/>
                Instagram: <i>kesbangpolkabbekasi</i><br/>
                Email: <u>badankesbangpol.kab.bekasi@gmail.com</u>
              </p>
              <h3 className="text-[12px] uppercase mt-0.5 tracking-[0.3em]">B E K A S I</h3>
            </div>
          </div>
        </div>
        <div className="border-b-[1px] border-black mb-2 w-full h-0"></div>

        {/* Content */}
        <div className="space-y-1 text-justify leading-snug text-[11px]">
          <div className="grid grid-cols-[60px_10px_auto] gap-y-0.5">
            <span>Nomor</span><span>:</span><span>{nomorSuratKesbangpol}</span>
            <span>Sifat</span><span>:</span><span>Biasa</span>
            <span>Lampiran</span><span>:</span><span>-</span>
            <span>Perihal</span><span>:</span><span className="font-bold">Surat Keterangan {isSMK ? "PKL / Magang" : "Magang/PKL"}</span>
          </div>

          <div className="mt-1">
            <p className="mb-0.5">Kepada</p>
            <div className="flex">
              <span className="w-8">Yth.</span>
              <div className="flex-1">
                <p className="font-bold">Kepala {pendaftaran.lowongan.dinas.namaDinas} Kab. Bekasi</p>
                <p className="font-bold mt-0.5">di-</p>
                <p className="ml-6 font-bold underline tracking-widest mt-0.5">C I K A R A N G P U S A T</p>
              </div>
            </div>
          </div>

          <div className="mt-1 indent-6">
            <p>
              Menindaklanjuti pendaftaran magang melalui sistem SIMAGANG Kabupaten Bekasi dan Surat Penerimaan Magang Nomor {finalNomorSurat}, berkenaan hal tersebut di atas dengan ini menerangkan bahwa:
            </p>
          </div>

          {/* Table */}
          <table className="w-full border-collapse text-center mt-1 mb-2 text-[10px]" style={{ border: "1px solid black" }}>
            <thead>
              <tr className="bg-white">
                <th className="py-1 px-1 w-8" style={{ border: "1px solid black" }}>No</th>
                <th className="py-1 px-1 w-32" style={{ border: "1px solid black" }}>NAMA</th>
                <th className="py-1 px-1" style={{ border: "1px solid black" }}>{labelId}</th>
                <th className="py-1 px-1" style={{ border: "1px solid black" }}>{labelJurusan}</th>
                <th className="py-1 px-1" style={{ border: "1px solid black" }}>NO. HP/<br/>E-MAIL</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="py-1 px-1" style={{ border: "1px solid black" }}>1.</td>
                <td className="py-1 px-1 text-left font-bold" style={{ border: "1px solid black" }}>{pendaftaran.user.namaLengkap}</td>
                <td className="py-1 px-1 font-bold" style={{ border: "1px solid black" }}>{pendaftaran.user.nik || "-"}</td>
                <td className="py-1 px-1 font-bold" style={{ border: "1px solid black" }}>{jenjang}/<br/>{pendaftaran.user.jurusan || "-"}</td>
                <td className="py-1 px-1 text-left font-bold" style={{ border: "1px solid black" }}>{pendaftaran.user.noTelp || "-"}/<br/><u>{pendaftaran.user.email}</u></td>
              </tr>
            </tbody>
          </table>

          <div className="indent-6">
            <p>
              Bermaksud akan mengadakan kegiatan {namaKegiatan} dalam rangka peningkatan profil kemampuan, terbentuknya etos kerja dan wawasan pekerjaan serta menerapkan pengetahuan yang didapat, baik pengetahuan teori maupun praktik yang akan dilaksanakan di tempat kerja yang Bapak/Ibu pimpin. Adapun pelaksanaan kegiatan {namaKegiatan} akan dilakukan pada Tanggal <strong>{tanggalMulai} s/d {tanggalSelesai}</strong>.
            </p>
            <p className="mt-1">
              Apabila berkenan mohon kiranya kepada yang bersangkutan diberikan kemudahan, dengan ketentuan sebagai berikut:
            </p>
          </div>

          <ol className="list-decimal pl-6 space-y-0.5 mt-0.5 text-[11px]">
            <li>Pada prinsipnya kami tidak keberatan sepanjang instansi tempat lokasi {namaKegiatan} memberikan izin;</li>
            <li>Melaporkan kedatangan kepada Instansi dimaksud dengan menunjukkan surat ini;</li>
            <li>Tidak diperkenankan melakukan kegiatan yang tidak sesuai/tidak ada kaitannya dengan topik masalah/tujuan akademik;</li>
            <li>Apabila kegiatan dimaksud belum selesai, agar menyampaikan permohonan perpanjangan oleh instansi pemohon ditujukan kepada Kepala Bakesbangpol Kabupaten Bekasi;</li>
            <li>Setelah selesai melaksanakan kegiatan {namaKegiatan}, agar melaporkan hasilnya kepada Plt. Bupati Bekasi Up Plt. Kepala Bakesbangpol Kabupaten Bekasi;</li>
            <li>Surat ini akan dicabut dan dinyatakan tidak berlaku apabila ternyata yang bersangkutan tidak memenuhi ketentuan-ketentuan sebagaimana tersebut di atas.</li>
          </ol>

          <div className="mt-1 indent-6">
            <p>Demikian agar maklum terima kasih.</p>
          </div>
        </div>

        {/* Footer / Signature */}
        <div className="mt-2 flex justify-end text-[11px]">
          <div className="text-center w-72 relative">
            <p>Ditetapkan di Bekasi</p>
            <p>Pada Tanggal {tglString}</p>
            <p className="font-bold mb-8">{kesbangpol?.jabatanKepalaDinas || "Sekretaris Badan Kesatuan Bangsa dan Politik"}<br/>Kabupaten Bekasi</p>
            
            {/* Stamp/Signature simulation */}
            <div className="absolute opacity-20 pointer-events-none transform -rotate-12 top-10 left-6">
              <div className="border-4 border-blue-600 rounded-full w-20 h-20 flex items-center justify-center p-1.5">
                <div className="border-2 border-blue-600 rounded-full w-full h-full flex flex-col items-center justify-center text-[6px] text-blue-800 font-bold text-center leading-tight">
                  <span>PEMERINTAH</span>
                  <span>KAB. BEKASI</span>
                  <span>BAKESBANGPOL</span>
                </div>
              </div>
            </div>

            <p className="font-bold underline uppercase">{kesbangpol?.namaKepalaDinas || "DR. SIMAGANG OTOMATIS"}</p>
            <p>{kesbangpol?.pangkatKepalaDinas || "Pembina Tk. I / IV.b"}</p>
            <p>{kesbangpol?.nipKepalaDinas ? `NIP. ${kesbangpol.nipKepalaDinas}` : "NIP. -"}</p>
          </div>
        </div>
        
        {/* Tembusan */}
        <div className="mt-1 text-[9px] max-w-sm">
          <p>Tembusan disampaikan kepada Yth:</p>
          <ol className="list-decimal pl-4">
            <li>Plt. Bupati Bekasi (sebagai laporan);</li>
            <li>Kepala Instansi / Kampus / Sekolah Asal Peserta.</li>
          </ol>
        </div>

        <div className="absolute bottom-6 left-12 text-[10px] text-gray-400">
          * Dokumen ini digenerate otomatis oleh Sistem SIMAGANG Pemkab Bekasi. (ID: {pendaftaran.id})
        </div>
      </div>
    </div>
  );
}
