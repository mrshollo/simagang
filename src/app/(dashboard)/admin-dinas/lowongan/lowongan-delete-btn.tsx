"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { deleteLowongan } from "@/app/actions/lowongan";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";

const MySwal = withReactContent(Swal);

export function LowonganDeleteBtn({ id, dinasId }: { id: string; dinasId: string }) {
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    MySwal.fire({
      title: "Apakah Anda yakin?",
      text: "Data lowongan ini akan dihapus permanen beserta pendaftaran terkait (jika ada cascade).",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Ya, Hapus!",
      cancelButtonText: "Batal",
    }).then(async (result) => {
      if (result.isConfirmed) {
        setLoading(true);
        const res = await deleteLowongan(id, dinasId);
        setLoading(false);
        
        if (res?.error) {
          MySwal.fire("Gagal!", res.error, "error");
        } else {
          MySwal.fire({
            icon: "success",
            title: "Dihapus!",
            text: "Data lowongan berhasil dihapus.",
            timer: 1500,
            showConfirmButton: false,
            toast: true,
            position: "top-end",
          });
        }
      }
    });
  }

  return (
    <Button 
      variant="outline" 
      size="sm" 
      onClick={handleDelete}
      disabled={loading}
      className="h-8 w-8 p-0 text-red-600 border-red-200 hover:bg-red-50 dark:hover:bg-red-950"
    >
      <Trash2 className="h-4 w-4" />
    </Button>
  );
}
