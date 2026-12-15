"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { UploadCloud, FileSpreadsheet, Download, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { importBatchLowongan } from "@/app/actions/lowongan";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";

const MySwal = withReactContent(Swal);

export function LowonganCsvImportModal({ dinasId }: { dinasId?: string }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [parsedRows, setParsedRows] = useState<{ posisi: string; kuota: number; deskripsi: string }[]>([]);
  const [fileName, setFileName] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Template CSV
  const handleDownloadTemplate = () => {
    const templateContent =
      "\uFEFF" +
      "Posisi,Kuota,Deskripsi\r\n" +
      '"Pranata Komputer",3,"Membantu pengembangan sistem portal dan pemeliharaan jaringan dinas"\r\n' +
      '"Pengadministrasi Umum",2,"Pengelolaan berkas korespondensi, arsip surat masuk dan keluar"\r\n' +
      '"Desain Grafis & Medsos",2,"Membuat konten publikasi, infografis, dan video dokumentasi kegiatan dinas"\r\n';

    const blob = new Blob([templateContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "template_lowongan_magang.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const reader = new FileReader();

    reader.onload = (evt) => {
      try {
        const text = evt.target?.result as string;
        if (!text) return;

        // Simple CSV Parser handling commas and quotes
        const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
        if (lines.length < 2) {
          MySwal.fire("Format Kosong", "File CSV tidak memiliki data baris.", "warning");
          return;
        }

        const parseCsvLine = (line: string) => {
          const result: string[] = [];
          let current = "";
          let inQuotes = false;
          for (let i = 0; i < line.length; i++) {
            const char = line[i];
            if (char === '"') {
              if (inQuotes && line[i + 1] === '"') {
                current += '"';
                i++;
              } else {
                inQuotes = !inQuotes;
              }
            } else if ((char === "," || char === ";") && !inQuotes) {
              result.push(current.trim());
              current = "";
            } else {
              current += char;
            }
          }
          result.push(current.trim());
          return result;
        };

        const rows: { posisi: string; kuota: number; deskripsi: string }[] = [];
        // Skip header
        for (let i = 1; i < lines.length; i++) {
          const cells = parseCsvLine(lines[i]);
          if (cells.length >= 2 && cells[0]) {
            const posisi = cells[0].replace(/^["']|["']$/g, "").trim();
            const kuota = parseInt(cells[1].replace(/[^0-9]/g, ""), 10) || 1;
            const deskripsi = (cells[2] || "Deskripsi tugas magang").replace(/^["']|["']$/g, "").trim();

            if (posisi) {
              rows.push({ posisi, kuota, deskripsi });
            }
          }
        }

        if (rows.length === 0) {
          MySwal.fire("Format Tidak Sesuai", "Tidak ditemukan baris data lowongan yang valid dalam CSV.", "warning");
          return;
        }

        setParsedRows(rows);
      } catch (err: any) {
        console.error("Error reading CSV:", err);
        MySwal.fire("Error", "Gagal membaca isi file CSV: " + err.message, "error");
      }
    };

    reader.readAsText(file);
  };

  const handleImportSubmit = async () => {
    if (parsedRows.length === 0) return;

    setLoading(true);
    try {
      const payload = parsedRows.map((r) => ({ ...r, dinasId }));
      const res = await importBatchLowongan(payload);
      if (res.success) {
        MySwal.fire({
          icon: "success",
          title: "Berhasil Diimpor!",
          text: `Sebanyak ${res.count} posisi lowongan berhasil ditambahkan ke instansi Anda.`,
          timer: 2500,
          showConfirmButton: false,
        });
        setOpen(false);
        setParsedRows([]);
        setFileName("");
      } else {
        MySwal.fire("Gagal", res.error || "Terjadi kesalahan saat mengimpor.", "error");
      }
    } catch (err: any) {
      MySwal.fire("Gagal", err.message || "Gagal menghubungi server.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            variant="outline"
            size="sm"
            className="h-9 gap-1.5 text-xs font-semibold border-indigo-200 text-indigo-700 bg-indigo-50/50 hover:bg-indigo-100 hover:text-indigo-800 dark:border-indigo-900/50 dark:text-indigo-300 dark:bg-indigo-950/30 dark:hover:bg-indigo-900/40 cursor-pointer shadow-sm"
          />
        }
      >
        <UploadCloud className="w-4 h-4 text-indigo-600" />
        <span>Unggah CSV</span>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[540px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-foreground text-base">
            <FileSpreadsheet className="w-5 h-5 text-indigo-600" />
            <span>Unggah Data Lowongan via CSV</span>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-3">
          <div className="p-3.5 bg-muted/40 rounded-2xl border border-border/60 flex items-center justify-between gap-3">
            <div className="text-xs text-muted-foreground">
              <p className="font-semibold text-foreground">Unduh Format Template CSV</p>
              <p className="text-[11px] mt-0.5">Format kolom: <code>Posisi, Kuota, Deskripsi</code></p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleDownloadTemplate}
              className="h-8 gap-1.5 text-xs font-semibold shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Template CSV
            </Button>
          </div>

          {/* Upload Drop Area */}
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-border/80 hover:border-indigo-500/60 rounded-2xl p-6 text-center cursor-pointer transition-colors bg-muted/20 hover:bg-indigo-50/20 flex flex-col items-center justify-center gap-2"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              className="hidden"
              onChange={handleFileUpload}
            />
            <div className="p-3 bg-indigo-500/10 rounded-2xl text-indigo-600">
              <UploadCloud className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-foreground">
                {fileName ? fileName : "Pilih atau Drag File CSV ke Sini"}
              </p>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Pastikan file berekstensi .csv dengan pemisah koma atau titik koma
              </p>
            </div>
          </div>

          {/* Preview rows */}
          {parsedRows.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-foreground flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Pratinjau ({parsedRows.length} Lowongan Ditemukan)
                </span>
                <span className="text-[11px] text-muted-foreground">Siap diimpor</span>
              </div>
              <div className="max-h-48 overflow-y-auto border border-border/60 rounded-xl divide-y divide-border/40 text-xs">
                {parsedRows.map((r, i) => (
                  <div key={i} className="p-2.5 flex items-start justify-between gap-3 bg-card">
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-foreground truncate">{r.posisi}</p>
                      <p className="text-[11px] text-muted-foreground truncate">{r.deskripsi}</p>
                    </div>
                    <span className="shrink-0 px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300 font-bold text-[10px]">
                      Kuota: {r.kuota}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-border/60">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setOpen(false);
              setParsedRows([]);
              setFileName("");
            }}
            disabled={loading}
            className="h-9 text-xs rounded-xl"
          >
            Batal
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={parsedRows.length === 0 || loading}
            onClick={handleImportSubmit}
            className="h-9 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl gap-1.5 shadow-md shadow-indigo-600/20 cursor-pointer"
          >
            {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Impor {parsedRows.length > 0 ? `(${parsedRows.length})` : ""} Data
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
