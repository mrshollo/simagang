"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { FileText, Upload, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { submitPerizinanKesbangpol } from "@/app/actions/kesbangpol";
import Swal from "sweetalert2";
import { UploadButton } from "@/utils/uploadthing";

export function KesbangpolForm({ pendaftaranId }: { pendaftaranId: string }) {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [filePenerimaan, setFilePenerimaan] = useState<string>("");
  const [fileKtm, setFileKtm] = useState<string>("");
  const [fileKtp, setFileKtp] = useState<string>("");
  const [filePernyataan, setFilePernyataan] = useState<string>("");

  const handleSubmit = async () => {
    if (!filePenerimaan || !fileKtm || !fileKtp || !filePernyataan) {
      Swal.fire({
        title: "Incomplete",
        text: "Semua file persyaratan harus diunggah.",
        icon: "warning"
      });
      return;
    }

    setIsSubmitting(true);
    const res = await submitPerizinanKesbangpol({
      pendaftaranId,
      fileSuratPenerimaanDinas: filePenerimaan,
      fileKtm,
      fileKtp,
      fileSuratPernyataan: filePernyataan
    });

    setIsSubmitting(false);
    if (res.success) {
      setOpen(false);
      Swal.fire("Berhasil", "Pengajuan Izin Kesbangpol berhasil dikirim.", "success");
    } else {
      Swal.fire("Gagal", res.error || "Terjadi kesalahan", "error");
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger>
        <Button className="w-full mt-3 bg-indigo-600 hover:bg-indigo-700 text-white shadow-md">
          <FileText className="w-4 h-4 mr-2" /> Ajukan Izin Kesbangpol
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Pengajuan Izin Kesbangpol</DialogTitle>
          <DialogDescription>
            Silakan unggah dokumen persyaratan untuk mendapatkan Surat Pengantar Magang dari Kesbangpol.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="bg-amber-50 border-l-4 border-amber-500 p-4 text-amber-800 text-sm">
            <p className="font-semibold flex items-center gap-2 mb-1">
              <AlertCircle className="w-4 h-4" /> Template Surat Pernyataan
            </p>
            <p>
              Gunakan format Surat Pernyataan standar. Jika belum memiliki, silakan mengunduh formatnya 
              <a href="#" className="font-bold underline ml-1">di sini (Placeholder)</a>.
            </p>
          </div>

          <div className="space-y-3">
            <UploadField 
              label="Surat Penerimaan Dinas" 
              value={filePenerimaan} 
              setValue={setFilePenerimaan} 
            />
            <UploadField 
              label="KTM (Kartu Tanda Mahasiswa)" 
              value={fileKtm} 
              setValue={setFileKtm} 
            />
            <UploadField 
              label="KTP (Kartu Tanda Penduduk)" 
              value={fileKtp} 
              setValue={setFileKtp} 
            />
            <UploadField 
              label="Surat Pernyataan (Bermaterai)" 
              value={filePernyataan} 
              setValue={setFilePernyataan} 
            />
          </div>

          <Button 
            onClick={handleSubmit} 
            disabled={isSubmitting || !filePenerimaan || !fileKtm || !fileKtp || !filePernyataan}
            className="w-full bg-emerald-600 hover:bg-emerald-700"
          >
            {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
            Kirim Pengajuan
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function UploadField({ label, value, setValue }: { label: string, value: string, setValue: (val: string) => void }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-medium">{label}</span>
      {value ? (
        <div className="flex items-center justify-between p-3 rounded-md bg-emerald-50 border border-emerald-200">
          <span className="text-xs font-semibold text-emerald-700 flex items-center">
            <CheckCircle2 className="w-4 h-4 mr-1" /> Terunggah
          </span>
          <Button variant="ghost" size="sm" onClick={() => setValue("")} className="h-6 text-xs text-red-600 hover:text-red-700 hover:bg-red-50">
            Hapus
          </Button>
        </div>
      ) : (
        <div className="border border-dashed border-border rounded-md p-2 flex justify-center bg-muted/20">
          <UploadButton
            endpoint="imageUploader"
            onClientUploadComplete={(res) => {
              if (res?.[0]) {
                setValue(res[0].url);
              }
            }}
            onUploadError={(error: Error) => {
              Swal.fire("Error", `Upload failed: ${error.message}`, "error");
            }}
            className="ut-button:bg-indigo-600 ut-button:ut-readying:bg-indigo-600/50 ut-button:ut-uploading:bg-indigo-600/50 ut-button:w-full ut-button:h-8 ut-button:text-xs"
          />
        </div>
      )}
    </div>
  );
}
