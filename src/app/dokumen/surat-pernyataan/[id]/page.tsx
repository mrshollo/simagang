import prisma from "@/lib/prisma";
import { notFound } from "next/navigation";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import PrintButton from "@/components/PrintButton";

export default async function SuratPernyataanPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;

  const session = await getServerSession(authOptions);
  if (!session) {
    redirect("/login");
  }

  const pendaftaran = await prisma.pendaftaran.findUnique({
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
        }
      },
      lowongan: {
        include: {
          dinas: true
        }
      }
    }
  });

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


  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-8 text-black print:bg-white print:p-0 print:block" style={{ fontFamily: "'Times New Roman', Times, serif" }}>
      <PrintButton targetId="surat-content" filename={`Surat_Pernyataan_${pendaftaran.user.namaLengkap.replace(/\s+/g, '_')}.pdf`} />
      <div id="surat-content" className="bg-white shadow-2xl rounded-sm w-full max-w-[800px] p-12 md:p-16 relative print:w-[210mm] print:h-[297mm] print:shadow-none print:p-[20mm] print:m-0 mx-auto box-border overflow-hidden">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-xl md:text-2xl font-bold uppercase underline tracking-wider mb-1">Surat Pernyataan Persetujuan Aturan Magang</h1>
        </div>

        {/* Content */}
        <div className="space-y-4 text-justify leading-relaxed text-sm md:text-base">
          <p>Yang bertanda tangan di bawah ini:</p>

          <table className="w-full mt-2 mb-4 ml-8">
            <tbody>
              <tr>
                <td className="w-48 py-1">Nama Lengkap</td>
                <td className="w-4 py-1">:</td>
                <td className="font-semibold">{pendaftaran.user.namaLengkap}</td>
              </tr>
              <tr>
                <td className="w-48 py-1">NIK</td>
                <td className="w-4 py-1">:</td>
                <td className="font-semibold">{pendaftaran.user.nik || "-"}</td>
              </tr>
              <tr>
                <td className="w-48 py-1">Asal Kampus/Sekolah</td>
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
                <td className="w-48 py-1">Instansi Tujuan</td>
                <td className="w-4 py-1">:</td>
                <td className="font-semibold">{pendaftaran.lowongan.dinas.namaDinas}</td>
              </tr>
            </tbody>
          </table>

          <p>Dengan ini menyatakan dengan sesungguhnya bahwa:</p>
          
          <ol className="list-decimal pl-10 space-y-2 mt-2">
            <li>Saya bersedia mengikuti seluruh peraturan dan tata tertib magang/praktik kerja lapangan (PKL) yang berlaku di lingkungan Pemerintah Kabupaten Bekasi.</li>
            <li>Saya akan menjaga nama baik almamater dan instansi Pemerintah Kabupaten Bekasi selama pelaksanaan kegiatan magang.</li>
            <li>Saya bersedia menjaga kerahasiaan data dan informasi (dokumen) instansi Pemerintah Kabupaten Bekasi yang tidak diperuntukkan untuk publik.</li>
            <li>Saya menjamin bahwa seluruh dokumen pendaftaran (CV, KTP, KTM, Surat Pengantar Kampus) yang saya lampirkan melalui SIMAGANG adalah asli dan benar adanya.</li>
            <li>Apabila saya melanggar hal-hal tersebut di atas, saya bersedia menerima sanksi yang berlaku, termasuk pembatalan status magang saya.</li>
          </ol>

          <div className="mt-8 indent-8">
            <p>
              Demikian surat pernyataan ini saya setujui secara digital melalui sistem SIMAGANG dengan penuh kesadaran dan tanpa ada paksaan dari pihak manapun, untuk dapat dipergunakan sebagaimana mestinya.
            </p>
          </div>
        </div>

        {/* Footer / Signature */}
        <div className="mt-12 flex justify-end">
          <div className="text-center w-64">
            <p className="mb-20">Yang Membuat Pernyataan,</p>
            
            {/* Stamp/Signature simulation */}
            <div className="absolute opacity-20 pointer-events-none transform rotate-12 translate-x-12 -translate-y-12">
              <div className="border-4 border-green-600 rounded-full w-24 h-24 flex items-center justify-center p-1">
                <div className="border border-green-600 rounded-full w-full h-full flex flex-col items-center justify-center text-[10px] text-green-800 font-bold text-center">
                  <span>DIGITAL</span>
                  <span>CONSENT</span>
                </div>
              </div>
            </div>

            <p className="font-bold underline uppercase">{pendaftaran.user.namaLengkap}</p>
            <p className="text-sm">Disetujui secara digital via SIMAGANG</p>
          </div>
        </div>
        
        {/* Verification badge */}
        <div className="absolute bottom-8 left-12 text-xs text-gray-400">
          * Dokumen ini merupakan persetujuan digital otomatis saat pendaftar mensubmit lamaran magang di SIMAGANG.
          <br/>
          * Berlaku sah sebagai pengganti tanda tangan basah. (ID: {pendaftaran.id})
        </div>
      </div>
    </div>
  );
}
