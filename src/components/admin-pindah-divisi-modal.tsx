"use client";

import { useState, useTransition, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, ArrowRightLeft, Building2, Briefcase } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { getLowonganForPindah, adminPindahDivisi } from "@/app/actions/permohonan-pindah";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";

const MySwal = withReactContent(Swal);

type Props = {
  pendaftaranId: string;
  currentLowonganId: string;
  currentLowonganName: string;
  dinasId: string;
  dinasName: string;
  mahasiswaName: string;
};

export function AdminPindahDivisiModal({
  pendaftaranId,
  currentLowonganId,
  currentLowonganName,
  dinasId,
  dinasName,
  mahasiswaName,
}: Props) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [availableLowongan, setAvailableLowongan] = useState<{ id: string; posisi: string; kuota: number }[]>([]);
  const [isLoadingLowongan, setIsLoadingLowongan] = useState(false);
  const [selectedLowonganId, setSelectedLowonganId] = useState("");
  const [catatan, setCatatan] = useState("");

  useEffect(() => {
    if (open) {
      setIsLoadingLowongan(true);
      getLowonganForPindah(dinasId, currentLowonganId).then((res) => {
        if (res.lowongan) {
          setAvailableLowongan(res.lowongan);
        }
        setIsLoadingLowongan(false);
      });
    } else {
      setSelectedLowonganId("");
      setCatatan("");
    }
  }, [open, dinasId, currentLowonganId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLowonganId) return;

    const target = availableLowongan.find((l) => l.id === selectedLowonganId);

    MySwal.fire({
      title: "Pindahkan Peserta Magang?",
      html: `Anda akan memindahkan <b>${mahasiswaName}</b> dari divisi <b>${currentLowonganName}</b> ke divisi <b>${target?.posisi || "tujuan"}</b>.<br/><span class="text-xs text-muted-foreground">Perpindahan ini dibatasi pada instansi yang sama: ${dinasName}.</span>`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Ya, Pindahkan",
      cancelButtonText: "Batal",
      confirmButtonColor: "#4f46e5",
      cancelButtonColor: "#64748b",
    }).then((result) => {
      if (result.isConfirmed) {
        startTransition(async () => {
          const res = await adminPindahDivisi({
            pendaftaranId,
            lowonganTujuanId: selectedLowonganId,
            catatan: catatan.trim() || undefined,
          });

          if (res?.error) {
            MySwal.fire({
              icon: "error",
              title: "Gagal Memindahkan",
              text: res.error,
              confirmButtonColor: "#ef4444",
            });
          } else {
            MySwal.fire({
              icon: "success",
              title: "Berhasil!",
              text: `Peserta ${mahasiswaName} berhasil dipindahkan ke divisi ${target?.posisi || ""}.`,
              timer: 2200,
              showConfirmButton: false,
            });
            setOpen(false);
          }
        });
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            variant="outline"
            size="sm"
            className="w-full h-8 gap-1.5 text-[11px] font-semibold border-indigo-200 text-indigo-700 hover:bg-indigo-50 hover:text-indigo-800 dark:border-indigo-900/50 dark:text-indigo-400 dark:hover:bg-indigo-950/30"
          />
        }
      >
        <ArrowRightLeft className="h-3.5 w-3.5" /> Pindah Divisi
      </DialogTrigger>
      <DialogContent className="sm:max-w-[480px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ArrowRightLeft className="w-5 h-5 text-indigo-600" />
              <span>Kelola Pindah Divisi</span>
            </DialogTitle>
            <DialogDescription>
              Pindahkan posisi magang peserta <strong>{mahasiswaName}</strong> ke divisi lain pada instansi yang sama.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            {/* Dinas Notice */}
            <div className="flex items-center gap-2 p-3 bg-muted/60 rounded-xl border border-border text-xs text-muted-foreground">
              <Building2 className="w-4 h-4 text-indigo-500 shrink-0" />
              <span>
                Instansi: <strong className="text-foreground">{dinasName}</strong> (Hanya divisi di dinas yang sama)
              </span>
            </div>

            {/* Current Position */}
            <div className="p-3 bg-indigo-500/5 border border-indigo-500/20 rounded-xl flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span className="text-muted-foreground">Divisi Saat Ini:</span>
              </div>
              <span className="font-bold text-foreground">{currentLowonganName}</span>
            </div>

            {/* Target Position Selection */}
            <div className="flex flex-col gap-2">
              <label htmlFor="lowonganTujuan" className="text-xs font-semibold text-foreground">
                Pilih Divisi Tujuan <span className="text-destructive">*</span>
              </label>

              {isLoadingLowongan ? (
                <div className="text-xs text-muted-foreground flex items-center gap-2 p-3 bg-muted/30 rounded-lg">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" /> Memuat divisi yang tersedia di {dinasName}...
                </div>
              ) : availableLowongan.length > 0 ? (
                <select
                  id="lowonganTujuan"
                  className="flex h-10 w-full rounded-xl border border-input bg-background px-3 py-2 text-xs font-medium shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer"
                  value={selectedLowonganId}
                  onChange={(e) => setSelectedLowonganId(e.target.value)}
                  required
                >
                  <option value="">-- Pilih Divisi / Posisi Tujuan --</option>
                  {availableLowongan.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.posisi} (Sisa Kuota: {l.kuota})
                    </option>
                  ))}
                </select>
              ) : (
                <div className="text-xs text-amber-600 bg-amber-500/10 border border-amber-500/20 p-3 rounded-xl">
                  Tidak ada divisi lain dengan kuota tersedia di instansi ini saat ini.
                </div>
              )}
            </div>

            {/* Catatan Admin */}
            <div className="flex flex-col gap-2">
              <label htmlFor="catatan" className="text-xs font-semibold text-foreground">
                Catatan / Alasan Pemindahan (Opsional)
              </label>
              <textarea
                id="catatan"
                rows={3}
                className="flex w-full rounded-xl border border-input bg-background px-3 py-2 text-xs shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                placeholder="Contoh: Kebutuhan rotasi unit kerja sesuai arahan pimpinan instansi..."
                value={catatan}
                onChange={(e) => setCatatan(e.target.value)}
              />
            </div>
          </div>

          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              className="w-full sm:w-auto h-9 text-xs"
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={isPending || isLoadingLowongan || availableLowongan.length === 0 || !selectedLowonganId}
              className="w-full sm:w-auto h-9 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white"
            >
              {isPending ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 mr-2 animate-spin" /> Memindahkan...
                </>
              ) : (
                <>
                  <ArrowRightLeft className="w-3.5 h-3.5 mr-1.5" /> Pindahkan Divisi
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
