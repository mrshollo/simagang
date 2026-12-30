"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Search, Eye, FileText, Upload, CheckCircle2, XCircle, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { updateStatusPerizinan } from "@/app/actions/kesbangpol";
import Swal from "sweetalert2";
import { UploadButton } from "@/utils/uploadthing";

export function PerizinanTable({ initialData }: { initialData: any[] }) {
  const [data, setData] = useState(initialData);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<any>(null);

  const filtered = data.filter(d => 
    d.pendaftaran.user.namaLengkap.toLowerCase().includes(search.toLowerCase()) ||
    d.pendaftaran.user.asalKampus?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Card className="bg-card shadow-sm border-border">
      <CardContent className="p-0">
        <div className="p-4 border-b border-border flex flex-wrap gap-4 justify-between items-center bg-muted/20">
          <div className="flex items-center max-w-sm w-full h-10 bg-background rounded-xl border border-border focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/20 px-3 transition-all">
            <Search className="h-4 w-4 text-muted-foreground shrink-0 mr-2.5 pointer-events-none" aria-hidden="true" />
            <input 
              type="text" 
              aria-label="Cari nama mahasiswa atau kampus"
              placeholder="Cari nama atau kampus..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 w-full h-full bg-transparent border-none outline-none text-sm text-foreground placeholder:text-muted-foreground min-w-0"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b border-border">
              <tr>
                <th className="px-6 py-4 font-medium">Mahasiswa</th>
                <th className="px-6 py-4 font-medium">Kampus</th>
                <th className="px-6 py-4 font-medium">Instansi Magang</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-muted/20 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-semibold text-foreground">{item.pendaftaran.user.namaLengkap}</div>
                    <div className="text-xs text-muted-foreground">{item.pendaftaran.user.email}</div>
                  </td>
                  <td className="px-6 py-4 text-muted-foreground">{item.pendaftaran.user.asalKampus}</td>
                  <td className="px-6 py-4 text-muted-foreground">{item.pendaftaran.lowongan.dinas.namaDinas}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${
                      item.status === 'PENDING' ? 'bg-amber-500/10 text-amber-800 dark:text-amber-400 border-amber-500/20' :
                      item.status === 'REVIEW' ? 'bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20' :
                      item.status === 'DISETUJUI' ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20' :
                      'bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20'
                    }`}>
                      {item.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Button variant="outline" size="sm" onClick={() => setSelected(item)}>
                      <Eye className="w-4 h-4 mr-2" /> Detail
                    </Button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                    Tidak ada data perizinan ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </CardContent>

      <ReviewModal 
        selected={selected} 
        onClose={() => setSelected(null)} 
        onUpdated={(updatedItem) => {
          setData(data.map(d => d.id === updatedItem.id ? updatedItem : d));
          setSelected(null);
        }}
      />
    </Card>
  );
}

function ReviewModal({ selected, onClose, onUpdated }: { selected: any, onClose: () => void, onUpdated: (item: any) => void }) {
  const [fileSuratBalasan, setFileSuratBalasan] = useState("");
  const [catatan, setCatatan] = useState(selected?.catatan || "");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Update status internally before submit if needed, but we do it directly on server action
  const handleUpdate = async (status: "REVIEW" | "DISETUJUI" | "DITOLAK") => {
    if (status === "DISETUJUI" && !fileSuratBalasan) {
      Swal.fire("Incomplete", "Untuk menyetujui, harap unggah Surat Dinas Kesbangpol.", "warning");
      return;
    }
    
    setIsSubmitting(true);
    const res = await updateStatusPerizinan(selected.id, status, fileSuratBalasan, catatan);
    setIsSubmitting(false);

    if (res.success) {
      Swal.fire("Berhasil", "Status berhasil diperbarui.", "success");
      onUpdated(res.data);
    } else {
      Swal.fire("Gagal", res.error || "Terjadi kesalahan", "error");
    }
  };

  if (!selected) return null;

  return (
    <Dialog open={!!selected} onOpenChange={(val) => !val && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Verifikasi Pengajuan Izin Kesbangpol</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-muted-foreground font-semibold uppercase mb-1">
                Data {selected.pendaftaran.user.jenjangPendidikan === "SMK" ? "Siswa SMK" : "Peserta / Mahasiswa"}
              </p>
              <p className="font-bold">{selected.pendaftaran.user.namaLengkap}</p>
              <p className="text-sm text-muted-foreground">{selected.pendaftaran.user.asalKampus}</p>
              <p className="text-sm text-muted-foreground font-medium text-emerald-600 dark:text-emerald-400">
                {selected.pendaftaran.user.jenjangPendidikan || "S1"} • {selected.pendaftaran.user.jurusan}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-semibold uppercase mb-1">Tujuan Magang</p>
              <p className="font-bold">{selected.pendaftaran.lowongan.posisi}</p>
              <p className="text-sm text-muted-foreground">{selected.pendaftaran.lowongan.dinas.namaDinas}</p>
            </div>
          </div>

          <div>
            <p className="text-xs text-muted-foreground font-semibold uppercase mb-3">Dokumen Persyaratan</p>
            <div className="grid grid-cols-2 gap-3">
              <DocLink href={selected.fileSuratPenerimaanDinas?.trim() === "TERVERIFIKASI_SISTEM" ? `/dokumen/surat-penerimaan/${selected.pendaftaranId}` : selected.fileSuratPenerimaanDinas} label="Surat Penerimaan Dinas" />
              <DocLink href={selected.fileKtm} label="KTM Mahasiswa" />
              <DocLink href={selected.fileKtp} label="KTP Mahasiswa" />
              <DocLink href={selected.fileSuratPernyataan === "DIGITAL_CONSENT_ACCEPTED" ? `/dokumen/surat-pernyataan/${selected.pendaftaranId}` : selected.fileSuratPernyataan} label="Surat Pernyataan" />
            </div>
          </div>

          <div className="border-t border-border pt-4">
            <label className="text-xs text-muted-foreground font-semibold uppercase mb-2 block">Surat Pengantar Kesbangpol (Opsional / Wajib jika Disetujui)</label>
            {fileSuratBalasan ? (
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between p-3 rounded-md bg-emerald-50 border border-emerald-200">
                  <span className="text-xs font-semibold text-emerald-700 flex items-center">
                    <CheckCircle2 className="w-4 h-4 mr-1" /> {fileSuratBalasan?.trim() === "TERVERIFIKASI_SISTEM" ? "Digenerate Otomatis oleh Sistem" : "Dokumen Terunggah"}
                  </span>
                  <Button variant="ghost" size="sm" onClick={() => setFileSuratBalasan("")} className="h-6 text-xs text-red-600 hover:text-red-700 hover:bg-red-50">
                    Hapus
                  </Button>
                </div>
                {fileSuratBalasan?.trim() === "TERVERIFIKASI_SISTEM" && (
                  <a href={`/dokumen/surat-izin-kesbangpol/${selected.pendaftaranId}`} target="_blank" rel="noreferrer" className="text-xs text-indigo-600 hover:underline flex items-center">
                    <FileText className="w-3 h-3 mr-1" /> Preview Dokumen Kesbangpol
                  </a>
                )}
                {fileSuratBalasan?.trim() !== "TERVERIFIKASI_SISTEM" && fileSuratBalasan.startsWith("http") && (
                  <a href={fileSuratBalasan} target="_blank" rel="noreferrer" className="text-xs text-indigo-600 hover:underline flex items-center">
                    <FileText className="w-3 h-3 mr-1" /> Lihat Dokumen
                  </a>
                )}
              </div>
            ) : (
              <div className="flex gap-2">
                <div className="border border-dashed border-border rounded-md p-4 flex justify-center bg-muted/20 flex-1">
                  <UploadButton
                    endpoint="imageUploader"
                    onClientUploadComplete={(res) => {
                      if (res?.[0]) setFileSuratBalasan(res[0].url);
                    }}
                    onUploadError={(error: Error) => {
                      Swal.fire("Error", `Upload failed: ${error.message}`, "error");
                    }}
                    className="ut-button:bg-indigo-600"
                  />
                </div>
                <div className="flex items-center justify-center border border-border rounded-md px-4 bg-muted/10 w-1/3 text-center">
                  <div className="flex flex-col gap-2 w-full">
                    <span className="text-xs text-muted-foreground">Atau gunakan dokumen digital otomatis:</span>
                    <Button type="button" size="sm" variant="outline" onClick={() => setFileSuratBalasan("TERVERIFIKASI_SISTEM")} className="text-xs bg-indigo-50 text-indigo-600 border-indigo-200 hover:bg-indigo-100">
                      Generate Otomatis
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div>
            <label htmlFor="catatan-kesbangpol" className="text-xs text-muted-foreground font-semibold uppercase mb-2 block">Catatan Tambahan (Opsional)</label>
            <textarea
              id="catatan-kesbangpol"
              className="w-full bg-background border border-border rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              rows={3}
              placeholder="Tulis alasan penolakan atau catatan lainnya..."
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
            ></textarea>
          </div>

          <div className="flex flex-wrap gap-3 pt-4 border-t border-border">
            <Button onClick={() => handleUpdate("REVIEW")} disabled={isSubmitting} variant="outline" className="flex-1 text-blue-600">
              Set Status: Sedang di-Review
            </Button>
            <Button onClick={() => handleUpdate("DITOLAK")} disabled={isSubmitting} variant="outline" className="flex-1 border-red-200 text-red-600 hover:bg-red-50">
              Tolak Pengajuan
            </Button>
            <Button onClick={() => handleUpdate("DISETUJUI")} disabled={isSubmitting} className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white">
              Setujui & Terbitkan Izin
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function DocLink({ href, label }: { href: string, label: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors group">
      <div className="bg-indigo-500/10 text-indigo-500 p-2 rounded-md group-hover:bg-indigo-500 group-hover:text-white transition-colors">
        <FileText className="w-4 h-4" />
      </div>
      <span className="text-sm font-medium text-foreground">{label}</span>
    </a>
  );
}
