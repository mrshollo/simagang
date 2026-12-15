"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { CreditCard, Printer, Camera, ExternalLink, Eye, RotateCw, ShieldCheck, QrCode } from "lucide-react";
import { UploadButton } from "@/utils/uploadthing";
import { updateMahasiswaPhoto } from "@/app/actions/user-management";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import Link from "next/link";
import { IdCardFront, IdCardBack, IdCardData } from "@/components/id-card-view";

const MySwal = withReactContent(Swal);

export type MahasiswaIdCardProps = {
  id: string;
  namaLengkap: string;
  email: string;
  nik?: string | null;
  asalKampus?: string | null;
  jurusan?: string | null;
  jenjangPendidikan?: string | null;
  noTelp?: string | null;
  fotoProfile?: string | null;
  statusMagang?: string;
  dinasName?: string | null;
  posisi?: string | null;
  tanggalMulai?: Date | string | null;
  tanggalSelesai?: Date | string | null;
};

export function IdCardModal({ student }: { student: MahasiswaIdCardProps }) {
  const [open, setOpen] = useState(false);
  const [activeSide, setActiveSide] = useState<"front" | "back">("front");
  const [photoUrl, setPhotoUrl] = useState<string>(student.fotoProfile || "");
  const [isUploading, setIsUploading] = useState(false);

  const cardData: IdCardData = {
    id: student.id,
    namaLengkap: student.namaLengkap,
    nik: student.nik,
    fotoProfile: photoUrl,
    asalKampus: student.asalKampus,
    jurusan: student.jurusan,
    jenjangPendidikan: student.jenjangPendidikan,
    noTelp: student.noTelp,
    statusMagang: student.statusMagang,
    dinasName: student.dinasName,
    posisi: student.posisi,
    tanggalMulai: student.tanggalMulai,
    tanggalSelesai: student.tanggalSelesai,
  };

  const handlePrint = () => {
    // Membuka halaman cetak resmi dengan auto-print trigger
    window.open(`/dokumen/id-card/${student.id}?print=true`, "_blank");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            variant="outline"
            size="sm"
            className="h-8 gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 hover:text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/50 dark:hover:bg-emerald-900/40 cursor-pointer"
          />
        }
      >
        <CreditCard className="w-3.5 h-3.5" /> ID Card
      </DialogTrigger>
      <DialogContent className="sm:max-w-[480px] max-h-[92vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-foreground text-base">
            <CreditCard className="w-5 h-5 text-emerald-600" />
            <span>Kartu Tanda Peserta Magang (ID Card)</span>
          </DialogTitle>
        </DialogHeader>

        <div className="flex flex-col items-center py-2 space-y-4">
          {/* Side Toggle Selector */}
          <div className="flex items-center p-1 bg-muted rounded-xl border border-border text-xs">
            <button
              type="button"
              onClick={() => setActiveSide("front")}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                activeSide === "front"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Tampak Depan
            </button>
            <button
              type="button"
              onClick={() => setActiveSide("back")}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                activeSide === "back"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Tampak Belakang
            </button>
          </div>

          {/* Interactive Card Render */}
          <div className="flex justify-center transition-all duration-300 transform scale-95 sm:scale-100">
            {activeSide === "front" ? (
              <IdCardFront data={cardData} />
            ) : (
              <IdCardBack data={cardData} />
            )}
          </div>

          {/* Super Admin Photo Upload Controls */}
          <div className="w-full p-3.5 bg-muted/40 rounded-2xl border border-border/60 flex flex-col items-center text-center gap-2">
            <div className="flex items-center justify-between w-full">
              <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                <Camera className="w-4 h-4 text-emerald-600" /> Foto Profil Mahasiswa
              </span>
              <span className="text-[11px] text-muted-foreground">
                {photoUrl ? "Foto Aktif" : "Belum Ada"}
              </span>
            </div>

            <div className="w-full flex items-center justify-between gap-3 pt-1 border-t border-border/40">
              <span className="text-[11px] text-muted-foreground text-left">
                {photoUrl ? "Ganti foto ID card mahasiswa ini" : "Tambahkan foto untuk ID card"}
              </span>
              <div className="shrink-0">
                <UploadButton
                  endpoint="imageUploader"
                  content={{ button: isUploading ? "Mengunggah..." : photoUrl ? "Ganti Foto" : "Unggah Foto" }}
                  onUploadBegin={() => setIsUploading(true)}
                  onClientUploadComplete={async (res) => {
                    if (res && res[0]) {
                      setPhotoUrl(res[0].url);
                      await updateMahasiswaPhoto(student.id, res[0].url);
                      MySwal.fire({
                        icon: "success",
                        title: "Foto Berhasil Disimpan",
                        text: "Foto profil mahasiswa telah diperbarui dan langsung tampil di ID Card.",
                        timer: 2000,
                        showConfirmButton: false,
                        toast: true,
                        position: "top-end",
                      });
                    }
                    setIsUploading(false);
                  }}
                  onUploadError={(error: Error) => {
                    MySwal.fire({ icon: "error", title: "Error", text: error.message, confirmButtonColor: "#ef4444" });
                    setIsUploading(false);
                  }}
                  appearance={{
                    button: "h-8 px-3 text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl cursor-pointer shadow-sm",
                    allowedContent: "hidden",
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Modal Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 pt-3 border-t border-border/60">
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <Link
              href={`/verifikasi/peserta/${student.id}`}
              target="_blank"
              className="text-xs font-semibold text-teal-700 bg-teal-50 hover:bg-teal-100 hover:text-teal-800 border border-teal-200 dark:bg-teal-950/40 dark:text-teal-300 dark:border-teal-800/50 flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-xl transition-colors"
              title="Lihat hasil pemindaian verifikasi web resmi"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-teal-600" /> Cek Verifikasi Web
            </Link>
            <Link
              href={`/dokumen/id-card/${student.id}`}
              target="_blank"
              className="text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 hover:text-emerald-800 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/50 flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-xl transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" /> Cetak A4
            </Link>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setOpen(false)}
              className="flex-1 sm:flex-initial h-9 text-xs rounded-xl"
            >
              Tutup
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handlePrint}
              className="flex-1 sm:flex-initial h-9 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl gap-1.5 shadow-md shadow-emerald-600/20 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" /> Cetak Langsung
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
