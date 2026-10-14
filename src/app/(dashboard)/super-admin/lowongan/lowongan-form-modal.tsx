"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus, Edit } from "lucide-react";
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
import { createLowongan, updateLowongan } from "@/app/actions/lowongan";
import { useRouter } from "next/navigation";

import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";

const MySwal = withReactContent(Swal);

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function LowonganFormModal({ 
  dinasList, 
  lowongan 
}: { 
  dinasList: { id: string, namaDinas: string }[];
  lowongan?: { id: string; dinasId: string; posisi: string; kuota: number; deskripsi: string | null };
}) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const isEdit = !!lowongan;
  const [selectedDinas, setSelectedDinas] = useState<string>(lowongan?.dinasId || "");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!selectedDinas) {
        MySwal.fire({
            icon: "error",
            title: "Gagal Menyimpan",
            text: "Dinas/Instansi harus dipilih",
            confirmButtonColor: "#10b981",
        });
        return;
    }

    setLoading(true);
    const formData = new FormData(e.currentTarget);
    
    let res;
    if (isEdit && lowongan) {
      res = await updateLowongan(lowongan.id, formData, selectedDinas);
    } else {
      res = await createLowongan(formData, selectedDinas);
    }
    
    if (res?.error) {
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
        text: isEdit ? "Lowongan berhasil diperbarui!" : "Lowongan baru berhasil ditambahkan!",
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
        render={
          isEdit ? (
            <Button variant="outline" size="sm" className="h-8 w-8 p-0 text-indigo-600 border-indigo-200 hover:bg-indigo-50 dark:hover:bg-indigo-950" />
          ) : (
            <Button className="bg-indigo-500 hover:bg-indigo-600 text-white font-medium rounded-xl gap-2 shadow-lg shadow-indigo-500/20" />
          )
        }
      >
        {isEdit ? <Edit className="h-4 w-4" /> : <><Plus className="h-4 w-4" /> Tambah Lowongan</>}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={onSubmit}>
          <DialogHeader>
            <DialogTitle>{isEdit ? "Edit Lowongan Magang" : "Tambah Lowongan Magang"}</DialogTitle>
            <DialogDescription>
              {isEdit ? "Ubah detail posisi magang yang sudah ada." : "Buka posisi magang baru untuk dinas atau instansi yang dipilih."}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label>Dinas / Instansi</Label>
              <Select value={selectedDinas} onValueChange={(val) => setSelectedDinas(val || "")} disabled={isEdit}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Pilih Instansi">
                    {selectedDinas 
                      ? dinasList.find(d => d.id === selectedDinas)?.namaDinas || "Pilih Instansi"
                      : undefined}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {dinasList.map(dinas => (
                    <SelectItem key={dinas.id} value={dinas.id}>
                      {dinas.namaDinas}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="posisi">Posisi / Pekerjaan</Label>
              <Input id="posisi" name="posisi" defaultValue={lowongan?.posisi} placeholder="Contoh: Web Developer" required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="kuota">Kuota Penerimaan</Label>
              <Input id="kuota" name="kuota" type="number" min="1" defaultValue={lowongan?.kuota} placeholder="Contoh: 5" required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="deskripsi">Deskripsi Pekerjaan & Persyaratan</Label>
              <Textarea 
                id="deskripsi" 
                name="deskripsi" 
                defaultValue={lowongan?.deskripsi || ""}
                placeholder="Tuliskan detail pekerjaan dan syarat mahasiswa..." 
                rows={4} 
                required
              />
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={loading} className="bg-indigo-500 hover:bg-indigo-600 text-white">
              {loading ? "Menyimpan..." : "Simpan"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
