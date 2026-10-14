"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { updatePengaturanSurat } from "@/app/actions/dinas";
import { Loader2, FileText, Save, Eye } from "lucide-react";
import Swal from "sweetalert2";

const ROMAN_MONTHS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];

export default function PengaturanClient({ dinas }: { dinas: any }) {
  const [isLoading, setIsLoading] = useState(false);
  const [kodeInstansi, setKodeInstansi] = useState(dinas.kodeInstansi || "");
  const [formatSurat, setFormatSurat] = useState(dinas.formatNomorSurat || "");
  const [namaKepalaDinas, setNamaKepalaDinas] = useState(dinas.namaKepalaDinas || "");
  const [nipKepalaDinas, setNipKepalaDinas] = useState(dinas.nipKepalaDinas || "");
  const [jabatanKepalaDinas, setJabatanKepalaDinas] = useState(dinas.jabatanKepalaDinas || "");
  const [pangkatKepalaDinas, setPangkatKepalaDinas] = useState(dinas.pangkatKepalaDinas || "");

  // Generate preview
  const generatePreview = () => {
    if (!formatSurat) return "Belum ada format";
    
    const now = new Date();
    const currentYear = now.getFullYear().toString();
    const currentMonth = ROMAN_MONTHS[now.getMonth()];
    // Simulasi counter surat yang ke-12
    const dummyNo = "012"; 
    
    return formatSurat
      .replace(/{no}/g, dummyNo)
      .replace(/{kode}/g, kodeInstansi || "KODE")
      .replace(/{tahun}/g, currentYear)
      .replace(/{bulan}/g, currentMonth);
  };

  async function onSubmit(formData: FormData) {
    setIsLoading(true);
    try {
      const res = await updatePengaturanSurat(dinas.id, formData);
      if (res.error) {
        Swal.fire({
          icon: "error",
          title: "Oops...",
          text: res.error,
        });
      } else {
        Swal.fire({
          icon: "success",
          title: "Berhasil!",
          text: "Pengaturan surat berhasil diperbarui.",
          timer: 1500,
          showConfirmButton: false,
        });
      }
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Terjadi Kesalahan",
        text: "Gagal menyimpan pengaturan.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <Card className="border-border/50 shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <FileText className="w-5 h-5 text-indigo-500" />
            Pengaturan Dokumen & Penomoran
          </CardTitle>
          <CardDescription>
            Atur bagaimana nomor surat akan digenerate otomatis dan informasi pimpinan instansi ini.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={onSubmit} className="space-y-6">
            <div className="space-y-4 bg-muted/30 p-5 rounded-xl border border-border/50">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="namaKepalaDinas" className="font-semibold">Nama Pimpinan / Kepala Dinas</Label>
                  <Input 
                    id="namaKepalaDinas" 
                    name="namaKepalaDinas" 
                    placeholder="Contoh: Dr. H. Fulan, M.Si" 
                    value={namaKepalaDinas}
                    onChange={(e) => setNamaKepalaDinas(e.target.value)}
                    className="bg-background"
                  />
                  <p className="text-xs text-muted-foreground">
                    Nama lengkap pimpinan beserta gelar.
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="nipKepalaDinas" className="font-semibold">NIP Pimpinan</Label>
                  <Input 
                    id="nipKepalaDinas" 
                    name="nipKepalaDinas" 
                    placeholder="Contoh: 19800101 200501 1 001" 
                    value={nipKepalaDinas}
                    onChange={(e) => setNipKepalaDinas(e.target.value)}
                    className="bg-background"
                  />
                  <p className="text-xs text-muted-foreground">
                    Nomor Induk Pegawai (NIP) pimpinan.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 pt-4 border-t border-border/50">
                <div className="space-y-2">
                  <Label htmlFor="jabatanKepalaDinas" className="font-semibold">Jabatan Pimpinan</Label>
                  <Input 
                    id="jabatanKepalaDinas" 
                    name="jabatanKepalaDinas" 
                    placeholder="Contoh: Sekretaris Badan Kesatuan Bangsa dan Politik" 
                    value={jabatanKepalaDinas}
                    onChange={(e) => setJabatanKepalaDinas(e.target.value)}
                    className="bg-background"
                  />
                  <p className="text-xs text-muted-foreground">
                    Jabatan lengkap pimpinan (muncul di atas nama pimpinan).
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pangkatKepalaDinas" className="font-semibold">Pangkat / Golongan Pimpinan</Label>
                  <Input 
                    id="pangkatKepalaDinas" 
                    name="pangkatKepalaDinas" 
                    placeholder="Contoh: Pembina Tk. I / IV.b" 
                    value={pangkatKepalaDinas}
                    onChange={(e) => setPangkatKepalaDinas(e.target.value)}
                    className="bg-background"
                  />
                  <p className="text-xs text-muted-foreground">
                    Pangkat dan golongan pimpinan.
                  </p>
                </div>
              </div>

              <div className="space-y-2 mt-4 pt-4 border-t border-border/50">
                <Label htmlFor="kodeInstansi" className="font-semibold">Kode Instansi</Label>
                <Input 
                  id="kodeInstansi" 
                  name="kodeInstansi" 
                  placeholder="Contoh: KESBANGPOL / DISKOMINFO" 
                  value={kodeInstansi}
                  onChange={(e) => setKodeInstansi(e.target.value)}
                  className="bg-background"
                />
                <p className="text-xs text-muted-foreground">
                  Singkatan atau kode resmi instansi Anda.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="formatNomorSurat" className="font-semibold">Format Nomor Surat</Label>
                <Input 
                  id="formatNomorSurat" 
                  name="formatNomorSurat" 
                  placeholder="Contoh: 800.2/{no}/{kode}/{tahun}" 
                  value={formatSurat}
                  onChange={(e) => setFormatSurat(e.target.value)}
                  className="bg-background font-mono text-sm"
                />
                <div className="text-xs text-muted-foreground space-y-1 mt-2">
                  <p>Variabel yang bisa digunakan:</p>
                  <ul className="list-disc pl-4 space-y-1">
                    <li><code className="text-indigo-500 font-bold">{"{no}"}</code> : Nomor urut otomatis (contoh: 01, 02, 03)</li>
                    <li><code className="text-indigo-500 font-bold">{"{kode}"}</code> : Mengambil dari Kode Instansi di atas</li>
                    <li><code className="text-indigo-500 font-bold">{"{tahun}"}</code> : Tahun berjalan (contoh: 2026)</li>
                    <li><code className="text-indigo-500 font-bold">{"{bulan}"}</code> : Bulan berjalan dalam angka Romawi (contoh: IX, X)</li>
                  </ul>
                </div>
              </div>
              
              {/* Dynamic Preview Section */}
              <div className="mt-4 p-4 bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Eye className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span className="text-sm font-semibold text-indigo-900 dark:text-indigo-200">Live Preview Nomor Surat:</span>
                </div>
                <div className="font-mono text-lg font-bold text-indigo-700 dark:text-indigo-300 break-all">
                  {generatePreview()}
                </div>
                <p className="text-[11px] text-muted-foreground mt-2">
                  *Nomor urut <code className="font-semibold">012</code> pada preview di atas hanya sebagai contoh. Saat surat digenerate, sistem akan melanjutkan dari nomor urut terakhir instansi Anda.
                </p>
              </div>
              
            </div>

            <Button type="submit" disabled={isLoading} className="w-full sm:w-auto gap-2 bg-indigo-600 hover:bg-indigo-700 text-white">
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {isLoading ? "Menyimpan..." : "Simpan Pengaturan"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
