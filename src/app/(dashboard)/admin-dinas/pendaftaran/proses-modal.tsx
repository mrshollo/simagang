"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PenSquare } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { updateStatusPendaftaran } from "@/app/actions/pendaftaran";
import { useRouter } from "next/navigation";

import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";

const MySwal = withReactContent(Swal);

export function ProsesModal({
  pendaftaranId,
  currentStatus,
  currentCatatan
}: {
  pendaftaranId: string;
  currentStatus: string;
  currentCatatan: string | null;
}) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState(currentStatus);
  const router = useRouter();

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const status = formData.get("status") as any;
    const catatanDinas = formData.get("catatan") as string;
    
    // Convert string to Date object for backend
    let tanggalMulai = null;
    let tanggalSelesai = null;
    
    if (status === "DITERIMA") {
      const startStr = formData.get("tanggalMulai") as string;
      const endStr = formData.get("tanggalSelesai") as string;
      if (startStr) tanggalMulai = new Date(startStr);
      if (endStr) tanggalSelesai = new Date(endStr);
    }

    const res = await updateStatusPendaftaran({
      pendaftaranId,
      status,
      catatanDinas,
      tanggalMulai,
      tanggalSelesai
    });

    if (res.error) {
      MySwal.fire({
        icon: "error",
        title: "Gagal Menyimpan",
        text: res.error,
        confirmButtonColor: "#10b981",
      });
    } else {
      setOpen(false);
      MySwal.fire({
        icon: "success",
        title: "Berhasil",
        text: "Status pendaftaran berhasil diperbarui!",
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
        render={<Button size="sm" className="w-full h-8 gap-1 text-xs bg-emerald-500 hover:bg-emerald-600 text-white" />}
      >
        <PenSquare className="h-3.5 w-3.5" /> Proses
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={onSubmit}>
          <DialogHeader>
            <DialogTitle>Proses Pendaftaran</DialogTitle>
            <DialogDescription>
              Ubah status pelamar dan berikan catatan (misal jadwal interview atau alasan penolakan).
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="status">Status Penerimaan</Label>
              <select 
                id="status" 
                name="status" 
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="PENDING">PENDING (Menunggu)</option>
                <option value="REVIEW">REVIEW (Sedang Ditinjau)</option>
                <option value="DITERIMA">DITERIMA (Lulus)</option>
                <option value="DITOLAK">DITOLAK (Tidak Lulus)</option>
              </select>
            </div>

            {selectedStatus === "DITERIMA" && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="tanggalMulai">Tanggal Mulai <span className="text-red-500">*</span></Label>
                  <input 
                    type="date"
                    id="tanggalMulai"
                    name="tanggalMulai"
                    required
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tanggalSelesai">Tanggal Selesai <span className="text-red-500">*</span></Label>
                  <input 
                    type="date"
                    id="tanggalSelesai"
                    name="tanggalSelesai"
                    required
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="catatan">Catatan untuk Mahasiswa</Label>
              <Textarea 
                id="catatan" 
                name="catatan" 
                defaultValue={currentCatatan || ""} 
                placeholder={selectedStatus === "DITERIMA" ? "Tuliskan lokasi penempatan atau pesan sambutan..." : "Tuliskan jadwal interview, tempat melapor, atau alasan penolakan..."}
                rows={3}
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={loading} className="bg-emerald-500 hover:bg-emerald-600 text-white">
              {loading ? "Menyimpan..." : "Simpan Perubahan"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
