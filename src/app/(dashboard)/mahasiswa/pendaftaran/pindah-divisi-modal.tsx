"use client";

import { useState, useTransition, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, ArrowRightLeft } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { getLowonganForPindah, createPermohonanPindah } from "@/app/actions/permohonan-pindah";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";

const MySwal = withReactContent(Swal);

export function PindahDivisiModal({ dinasId, currentLowonganId, lowonganName }: { dinasId: string, currentLowonganId: string, lowonganName: string }) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [availableLowongan, setAvailableLowongan] = useState<{id: string, posisi: string, kuota: number}[]>([]);
  const [isLoadingLowongan, setIsLoadingLowongan] = useState(false);
  const [selectedLowonganId, setSelectedLowonganId] = useState("");
  const [alasan, setAlasan] = useState("");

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
      setAlasan("");
    }
  }, [open, dinasId, currentLowonganId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLowonganId || !alasan.trim()) return;

    startTransition(async () => {
      const res = await createPermohonanPindah({
        lowonganAsalId: currentLowonganId,
        lowonganTujuanId: selectedLowonganId,
        alasan: alasan,
      });

      if (res?.error) {
        MySwal.fire({
          icon: "error",
          title: "Gagal",
          text: res.error,
          confirmButtonColor: "#ef4444",
        });
      } else {
        MySwal.fire({
          icon: "success",
          title: "Berhasil!",
          text: "Permohonan pindah divisi berhasil dikirim. Menunggu persetujuan instansi.",
          timer: 2000,
          showConfirmButton: false,
          toast: true,
          position: "top-end",
        });
        setOpen(false);
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button variant="outline" size="sm" className="gap-1.5 h-7 px-2 text-xs border-emerald-500/30 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800 dark:text-emerald-400 dark:hover:bg-emerald-950/30" />
        }
      >
        <ArrowRightLeft className="w-3.5 h-3.5" /> Pindah Divisi
      </DialogTrigger>
      <DialogContent className="sm:max-w-[450px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Ajukan Pindah Divisi</DialogTitle>
            <DialogDescription>
              Ajukan permohonan pindah dari posisi <strong>{lowonganName}</strong> ke divisi lain yang tersedia di instansi ini.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="p-2.5 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-xs text-indigo-700 dark:text-indigo-400">
              Perpindahan divisi dibatasi <strong>hanya di instansi/dinas yang sama</strong> dan wajib diverifikasi & dikelola oleh Admin instansi.
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="tujuan" className="text-sm font-medium">Pilih Divisi Tujuan</label>
              {isLoadingLowongan ? (
                <div className="text-sm text-muted-foreground flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" /> Memuat daftar divisi...
                </div>
              ) : availableLowongan.length > 0 ? (
                <select 
                  id="tujuan" 
                  className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  value={selectedLowonganId}
                  onChange={(e) => setSelectedLowonganId(e.target.value)}
                  required
                >
                  <option value="" disabled>Pilih posisi...</option>
                  {availableLowongan.map(l => (
                    <option key={l.id} value={l.id}>{l.posisi} (Sisa Kuota: {l.kuota})</option>
                  ))}
                </select>
              ) : (
                <div className="text-sm text-red-500 bg-red-50 dark:bg-red-950/30 p-2 rounded-md">
                  Maaf, saat ini tidak ada divisi lain yang membuka lowongan di instansi ini.
                </div>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="alasan" className="text-sm font-medium">Alasan Pindah</label>
              <textarea
                id="alasan"
                required
                rows={3}
                className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                placeholder="Jelaskan alasan mengapa Anda ingin pindah ke divisi ini..."
                value={alasan}
                onChange={(e) => setAlasan(e.target.value)}
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={isPending}>
              Batal
            </Button>
            <Button 
              type="submit" 
              className="bg-emerald-500 hover:bg-emerald-600 text-white" 
              disabled={isPending || !selectedLowonganId || isLoadingLowongan || availableLowongan.length === 0}
            >
              {isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              Ajukan Permohonan
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
