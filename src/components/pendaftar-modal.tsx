"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Users, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { getPendaftarByLowonganId } from "@/app/actions/lowongan";
import { StatusDaftar } from "@prisma/client";

type PendaftarData = {
  id: string;
  status: StatusDaftar;
  createdAt: Date;
  user: {
    namaLengkap: string;
    asalKampus: string;
    jurusan: string;
    jenjangPendidikan?: string;
  };
};

export function PendaftarModal({ lowonganId, count, posisi }: { lowonganId: string; count: number; posisi: string }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [pendaftar, setPendaftar] = useState<PendaftarData[]>([]);
  const [error, setError] = useState<string | null>(null);

  const fetchPendaftar = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getPendaftarByLowonganId(lowonganId);
      if (res.error) {
        setError(res.error);
      } else if (res.pendaftaran) {
        setPendaftar(res.pendaftaran as any);
      }
    } catch (err) {
      setError("Terjadi kesalahan.");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen) {
      fetchPendaftar();
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={
          <button type="button" className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-muted/60 text-xs font-semibold text-foreground flex-1 justify-center border border-border/40 hover:bg-muted transition-colors cursor-pointer w-full" />
        }
      >
        <Users className="w-3.5 h-3.5 text-teal-500" /> Pendaftar: {count}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[550px] max-h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Daftar Pendaftar</DialogTitle>
          <DialogDescription>
            Lowongan: <strong>{posisi}</strong>
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto pr-2 mt-4 space-y-3">
          {loading ? (
            <div className="flex items-center justify-center p-8">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : error ? (
            <div className="p-4 text-center text-red-500 text-sm border border-red-200 bg-red-50 rounded-lg">
              {error}
            </div>
          ) : pendaftar.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground text-sm border border-dashed rounded-lg">
              Belum ada pendaftar untuk lowongan ini.
            </div>
          ) : (
            pendaftar.map((p) => (
              <div key={p.id} className="flex flex-col gap-2 p-4 border rounded-xl bg-card hover:border-indigo-500/30 transition-colors">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex flex-col">
                    <span className="font-bold text-sm text-foreground">{p.user.namaLengkap}</span>
                    <span className="text-xs text-muted-foreground">{p.user.jenjangPendidikan ? `${p.user.jenjangPendidikan} • ` : ""}{p.user.asalKampus} • {p.user.jurusan}</span>
                  </div>
                  <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full uppercase tracking-wider border shrink-0 ${
                    p.status === "PENDING" ? "bg-amber-100 text-amber-700 border-amber-200" :
                    p.status === "DITERIMA" ? "bg-teal-100 text-teal-700 border-teal-200" :
                    p.status === "DIPINDAHKAN" ? "bg-blue-100 text-blue-700 border-blue-200" :
                    "bg-red-100 text-red-700 border-red-200"
                  }`}>
                    {p.status}
                  </span>
                </div>
                <div className="text-[10px] text-muted-foreground">
                  Mendaftar pada: {new Date(p.createdAt).toLocaleDateString("id-ID", { day: 'numeric', month: 'long', year: 'numeric' })}
                </div>
              </div>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
