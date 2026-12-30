"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Trash2, Loader2 } from "lucide-react";
import { cancelPendaftaran } from "@/app/actions/pendaftaran";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const MySwal = withReactContent(Swal);

export function CancelButton({ pendaftaranId }: { pendaftaranId: string }) {
  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);

  const handleCancel = () => {
    startTransition(async () => {
      const res = await cancelPendaftaran(pendaftaranId);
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
          text: "Pendaftaran berhasil dibatalkan!",
          timer: 1500,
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
        render={<Button variant="ghost" size="sm" className="text-red-700 hover:text-red-800 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 gap-1.5 h-7 px-2 text-xs" />}
      >
        <Trash2 className="w-3.5 h-3.5" /> Batal
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Batalkan Lamaran Magang?</DialogTitle>
          <DialogDescription>
            Apakah Anda yakin ingin membatalkan lamaran magang ini? Anda tidak dapat mengurungkan tindakan ini, tetapi Anda masih bisa melamar kembali posisi ini nanti.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2 sm:gap-0 mt-4">
          <Button variant="outline" onClick={() => setOpen(false)} disabled={isPending}>Tutup</Button>
          <Button 
            onClick={(e) => {
              e.preventDefault();
              handleCancel();
            }}
            disabled={isPending}
            className="bg-red-500 hover:bg-red-600 text-white"
          >
            {isPending ? (
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
            ) : null}
            Ya, Batalkan
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
