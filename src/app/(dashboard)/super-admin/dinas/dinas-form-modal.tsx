"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createDinas } from "@/app/actions/dinas";
import { useRouter } from "next/navigation";

import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";

const MySwal = withReactContent(Swal);

export function DinasFormModal() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const res = await createDinas(formData);
    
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
        text: "Dinas baru berhasil ditambahkan!",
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
        render={<Button className="bg-emerald-500 hover:bg-emerald-600 text-white font-medium rounded-xl gap-2 shadow-lg shadow-emerald-500/20" />}
      >
        <Plus className="h-4 w-4" /> Tambah Dinas Baru
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={onSubmit}>
          <DialogHeader>
            <DialogTitle>Tambah Dinas Baru</DialogTitle>
            <DialogDescription>
              Masukkan informasi dinas atau SKPD baru ke dalam sistem.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="namaDinas">Nama Dinas / SKPD</Label>
              <Input id="namaDinas" name="namaDinas" placeholder="Dinas Komunikasi dan Informatika" required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="deskripsi">Deskripsi Singkat</Label>
              <Textarea 
                id="deskripsi" 
                name="deskripsi" 
                placeholder="Dinas yang mengurus urusan pemerintahan bidang komunikasi dan informatika" 
                rows={3} 
              />
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={loading} className="bg-emerald-500 hover:bg-emerald-600 text-white">
              {loading ? "Menyimpan..." : "Simpan Dinas"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
