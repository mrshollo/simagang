"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { createPendaftaran } from "@/app/actions/pendaftaran";
import { useRouter } from "next/navigation";
import Link from "next/link";

import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";

const MySwal = withReactContent(Swal);

export function LamarModal({ lowonganId, isProfileComplete }: { lowonganId: string, isProfileComplete: boolean }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleLamar() {
    setLoading(true);
    const res = await createPendaftaran({ lowonganId });
    
    if (res.error) {
      MySwal.fire({
        icon: "error",
        title: "Gagal Melamar",
        text: res.error,
        confirmButtonColor: "#10b981",
      });
    } else {
      setOpen(false);
      MySwal.fire({
        icon: "success",
        title: "Berhasil!",
        text: "Lamaran magang berhasil dikirim!",
        timer: 1500,
        showConfirmButton: false,
        toast: true,
        position: "top-end",
      });
      router.refresh();
    }
    setLoading(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger 
        render={<Button className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white transition-all shadow-lg shadow-emerald-500/30 rounded-full px-6 font-semibold hover:scale-105" />}
      >
        Lamar Posisi Ini
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Konfirmasi Pendaftaran</DialogTitle>
          <DialogDescription>
            Dokumen Anda akan otomatis dikirimkan ke pihak instansi terkait.
          </DialogDescription>
        </DialogHeader>

        <div className="py-6">
          {isProfileComplete ? (
            <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 flex flex-col items-center justify-center text-center space-y-3">
              <CheckCircle2 className="h-10 w-10 text-emerald-500" />
              <div>
                <h4 className="font-bold text-emerald-600 dark:text-emerald-400">Profil Anda Sudah Lengkap</h4>
                <p className="text-sm text-emerald-600/80 mt-1">CV, Surat Pengantar, dan KTP Anda siap dikirimkan.</p>
              </div>
            </div>
          ) : (
            <div className="bg-destructive/10 border border-destructive/20 rounded-xl p-4 flex flex-col items-center justify-center text-center space-y-3">
              <AlertTriangle className="h-10 w-10 text-destructive" />
              <div>
                <h4 className="font-bold text-destructive">Profil Belum Lengkap!</h4>
                <p className="text-sm text-destructive/80 mt-1">Anda harus melengkapi Biodata, CV, Surat Pengantar Kampus, dan KTP di halaman Profil sebelum bisa melamar.</p>
              </div>
              <Link href="/mahasiswa/profile" onClick={() => setOpen(false)} className="mt-2 inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium h-9 px-4 py-2 border border-destructive/30 text-destructive hover:bg-destructive/20 w-full transition-colors">
                Lengkapi Profil Sekarang
              </Link>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 mt-2">
          <Button type="button" variant="outline" onClick={() => setOpen(false)}>
            Batal
          </Button>
          <Button 
            type="button" 
            onClick={handleLamar}
            disabled={loading || !isProfileComplete} 
            className="bg-emerald-500 hover:bg-emerald-600 text-white shadow-emerald-500/20 shadow-lg"
          >
            {loading ? "Memproses..." : "Kirim Lamaran Sekarang"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
