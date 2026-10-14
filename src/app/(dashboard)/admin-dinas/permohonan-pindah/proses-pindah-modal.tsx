"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Check, X, Loader2, ArrowRightLeft } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { prosesPermohonanPindah } from "@/app/actions/permohonan-pindah";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";

const MySwal = withReactContent(Swal);

type Props = {
  permohonanId: string;
  currentStatus: string;
  currentCatatan: string | null;
  namaLengkap: string;
  asal: string;
  tujuan: string;
};

export function ProsesPindahModal({ permohonanId, currentStatus, currentCatatan, namaLengkap, asal, tujuan }: Props) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [catatan, setCatatan] = useState(currentCatatan || "");

  const handleProses = (isDisetujui: boolean) => {
    startTransition(async () => {
      const res = await prosesPermohonanPindah({
        permohonanId,
        isDisetujui,
        catatanDinas: catatan.trim() || undefined,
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
          title: "Berhasil",
          text: `Permohonan pindah berhasil ${isDisetujui ? "disetujui" : "ditolak"}!`,
          timer: 1500,
          showConfirmButton: false,
        });
        setOpen(false);
      }
    });
  };

  if (currentStatus !== "PENDING") {
    return (
      <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs font-medium bg-muted text-muted-foreground hover:bg-muted pointer-events-none" disabled>
        Sudah Diproses
      </Button>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs font-medium border-teal-200 text-teal-700 hover:bg-teal-50 hover:text-teal-800 dark:border-teal-900/50 dark:text-teal-400 dark:hover:bg-teal-950/30" />
        }
      >
        Proses Pengajuan
      </DialogTrigger>
      <DialogContent className="sm:max-w-[450px]">
        <DialogHeader>
          <DialogTitle>Proses Permohonan Pindah Divisi</DialogTitle>
          <DialogDescription>
            Mahasiswa <strong>{namaLengkap}</strong> mengajukan permohonan pindah.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="flex flex-col gap-1 items-center justify-center p-3 bg-muted rounded-lg text-sm border border-border/50">
            <span className="font-semibold">{asal}</span>
            <ArrowRightLeft className="w-4 h-4 text-muted-foreground my-1" />
            <span className="font-semibold text-teal-600 dark:text-teal-400">{tujuan}</span>
          </div>

          <div className="flex flex-col gap-2 mt-2">
            <label htmlFor="catatan" className="text-sm font-medium">Catatan (Opsional)</label>
            <textarea
              id="catatan"
              rows={3}
              className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              placeholder="Berikan catatan tambahan untuk mahasiswa..."
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
            />
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0 mt-2">
          <Button
            type="button"
            variant="outline"
            className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
            disabled={isPending}
            onClick={() => handleProses(false)}
          >
            {isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <X className="w-4 h-4 mr-1.5" />}
            Tolak
          </Button>
          <Button
            type="button"
            className="bg-teal-600 hover:bg-teal-700 text-white"
            disabled={isPending}
            onClick={() => handleProses(true)}
          >
            {isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Check className="w-4 h-4 mr-1.5" />}
            Setujui Pindah
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
