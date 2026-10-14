"use client";

import { Button } from "@/components/ui/button";
import { CheckSquare } from "lucide-react";
import { useState } from "react";
import { selesaiMagangAction } from "@/app/actions/pendaftaran";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";

const MySwal = withReactContent(Swal);

export function SelesaiMagangBtn({ pendaftaranId, statusPendaftaran }: { pendaftaranId: string, statusPendaftaran: string }) {
  const [isLoading, setIsLoading] = useState(false);

  if (statusPendaftaran === "SELESAI") {
    return (
      <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs text-emerald-600 border-emerald-500/30 bg-emerald-500/10 cursor-default hover:bg-emerald-500/10" disabled>
        <CheckSquare className="h-3.5 w-3.5" /> Selesai Magang
      </Button>
    );
  }

  const handleSelesai = async () => {
    MySwal.fire({
      title: "Tandai Selesai Magang?",
      text: "Status mahasiswa akan diubah menjadi Selesai Magang dan berkas surat kampus akan direset.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Ya, Selesai",
      cancelButtonText: "Batal",
      confirmButtonColor: "#10b981",
    }).then(async (result) => {
      if (result.isConfirmed) {
        setIsLoading(true);
        const res = await selesaiMagangAction(pendaftaranId);
        setIsLoading(false);

        if (res.success) {
          MySwal.fire("Berhasil", "Mahasiswa telah ditandai selesai magang.", "success");
        } else {
          MySwal.fire("Gagal", res.error || "Terjadi kesalahan.", "error");
        }
      }
    });
  };

  return (
    <Button 
      variant="default" 
      size="sm" 
      onClick={handleSelesai}
      disabled={isLoading}
      className="h-8 gap-1.5 text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
    >
      <CheckSquare className="h-3.5 w-3.5" /> {isLoading ? "Memproses..." : "Selesai Magang"}
    </Button>
  );
}
