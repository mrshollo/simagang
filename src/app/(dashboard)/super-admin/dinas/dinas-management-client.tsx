"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Edit, Trash2, ShieldAlert, Building2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { updateDinas, deleteDinas } from "@/app/actions/dinas";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";

const MySwal = withReactContent(Swal);

export function DinasManagementClient({ dinasList }: { dinasList: any[] }) {
  const router = useRouter();
  
  // State for Edit
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedDinas, setSelectedDinas] = useState<any>(null);

  const openEditModal = (dinas: any) => {
    setSelectedDinas(dinas);
    setIsEditModalOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedDinas) return;
    
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const res = await updateDinas(selectedDinas.id, formData);
    
    if (res.error) {
      MySwal.fire("Gagal", res.error, "error");
    } else {
      setIsEditModalOpen(false);
      MySwal.fire({
        icon: "success",
        title: "Berhasil",
        text: "Data dinas berhasil diperbarui",
        toast: true,
        position: "top-end",
        timer: 1500,
        showConfirmButton: false,
      });
      router.refresh();
    }
    setLoading(false);
  };

  const handleDelete = (id: string) => {
    MySwal.fire({
      title: "Apakah Anda yakin?",
      text: "Data dinas akan dihapus permanen. Pastikan tidak ada data yang terikat (admin/lowongan).",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#94a3b8",
      confirmButtonText: "Ya, Hapus!",
      cancelButtonText: "Batal",
    }).then(async (result) => {
      if (result.isConfirmed) {
        const res = await deleteDinas(id);
        if (res.error) {
          MySwal.fire("Gagal Menghapus", res.error, "error");
        } else {
          MySwal.fire("Terhapus!", "Data dinas telah dihapus.", "success");
          router.refresh();
        }
      }
    });
  };

  if (dinasList.length === 0) {
    return (
      <div className="text-sm text-muted-foreground py-8 text-center border-t border-border">
        Belum ada data dinas.
      </div>
    );
  }

  return (
    <>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {dinasList.map((d) => (
          <div key={d.id} className="bg-card/50 backdrop-blur-xl border border-border/50 shadow-sm hover:shadow-md hover:border-emerald-500/30 transition-all duration-300 group overflow-hidden rounded-3xl flex flex-col">
            <div className="p-6 flex-1 flex flex-col">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div className="p-3 bg-emerald-500/10 rounded-2xl text-emerald-600 dark:text-emerald-400 group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-300 shrink-0">
                  <Building2 className="w-5 h-5" />
                </div>
                
                <div className="flex items-center gap-2 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                  <Button variant="outline" size="icon" onClick={() => openEditModal(d)} className="h-8 w-8 text-blue-600 border-blue-200 hover:bg-blue-50">
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="icon" onClick={() => handleDelete(d.id)} className="h-8 w-8 text-red-600 border-red-200 hover:bg-red-50">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              
              <h4 className="text-lg font-bold text-foreground mb-2 line-clamp-2 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                {d.namaDinas}
              </h4>
              
              <p className="text-sm text-muted-foreground line-clamp-3 mb-6 flex-1">
                {d.deskripsi || "Tidak ada deskripsi"}
              </p>

              <div className="flex items-center gap-3 mt-auto pt-4 border-t border-border/50">
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-muted/60 text-xs font-semibold text-foreground flex-1 justify-center border border-border/40">
                  <span className="text-emerald-500">{d._count.lowongan}</span> Lowongan
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-muted/60 text-xs font-semibold text-foreground flex-1 justify-center border border-border/40">
                  <span className="text-blue-500">{d._count.admin}</span> Admin
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Edit Modal */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <form onSubmit={handleEditSubmit}>
            <DialogHeader>
              <DialogTitle>Edit Dinas / SKPD</DialogTitle>
              <DialogDescription>
                Ubah informasi nama dan deskripsi instansi.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="namaDinas">Nama Dinas / SKPD</Label>
                <Input 
                  id="namaDinas" 
                  name="namaDinas" 
                  defaultValue={selectedDinas?.namaDinas} 
                  required 
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="deskripsi">Deskripsi Singkat</Label>
                <Textarea 
                  id="deskripsi" 
                  name="deskripsi" 
                  defaultValue={selectedDinas?.deskripsi || ""} 
                  rows={3} 
                />
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={() => setIsEditModalOpen(false)}>
                Batal
              </Button>
              <Button type="submit" disabled={loading} className="bg-emerald-500 hover:bg-emerald-600 text-white">
                {loading ? "Menyimpan..." : "Simpan Perubahan"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
