"use client";

import { useState } from "react";
import { Building2, Clock, Users, CheckCircle2, AlertTriangle, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { createPendaftaran } from "@/app/actions/pendaftaran";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";

const MySwal = withReactContent(Swal);

interface DashboardVacancyCardProps {
  item: {
    id: string;
    posisi: string;
    deskripsi: string;
    kuota: number;
    createdAt: Date;
    dinas: {
      namaDinas: string;
    };
    _count?: {
      pendaftaran: number;
    };
  };
  isProfileComplete: boolean;
}

export function DashboardVacancyCard({ item, isProfileComplete }: DashboardVacancyCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  
  const acceptedCount = item._count?.pendaftaran || 0;
  const slotsLeft = Math.max(0, item.kuota - acceptedCount);
  const isFull = slotsLeft === 0;

  async function handleLamar() {
    setLoading(true);
    const res = await createPendaftaran({ lowonganId: item.id });
    
    if (res.error) {
      MySwal.fire({
        icon: "error",
        title: "Gagal Melamar",
        text: res.error,
        confirmButtonColor: "#10b981",
      });
    } else {
      setIsOpen(false);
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
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <div
        onClick={() => !isFull && setIsOpen(true)}
        className={`group bg-card/80 backdrop-blur-xl border-2 ${isFull ? 'border-red-500/20' : 'border-border/60 hover:border-emerald-500/50'} rounded-3xl p-5 transition-all duration-300 hover:shadow-2xl hover:shadow-emerald-500/10 hover:-translate-y-1 flex flex-col justify-between ${isFull ? '' : 'cursor-pointer'} text-left min-w-0`}
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-black ${isFull ? 'bg-red-500/10 text-red-600 dark:text-red-400' : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'}`}>
              {isFull ? <span className="h-2 w-2 rounded-full bg-red-500"></span> : <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>}
              {isFull ? 'KUOTA PENUH' : 'TERBUKA'}
            </span>
            
            <span className={`inline-flex items-center gap-1.5 text-xs font-black px-3 py-1.5 rounded-lg ${isFull ? 'bg-muted text-muted-foreground' : (slotsLeft <= 2 ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400' : 'bg-blue-500/10 text-blue-600 dark:text-blue-400')}`}>
              <Users className="h-3.5 w-3.5" /> SISA {slotsLeft}
            </span>
          </div>

          <h3 className="text-xl font-black text-foreground leading-tight mb-2 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors line-clamp-2">
            {item.posisi}
          </h3>
          <p className="text-sm font-bold text-muted-foreground flex items-center gap-2 mb-4 bg-background p-2 rounded-lg border border-border/50 min-w-0">
            <Building2 className="h-4 w-4 text-emerald-500 shrink-0" />
            <span className="truncate">{item.dinas.namaDinas}</span>
          </p>

          <p className="text-sm text-muted-foreground/90 line-clamp-2 leading-relaxed font-medium">
            {item.deskripsi}
          </p>
        </div>

        <div className="mt-6 pt-4 border-t border-border/50 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-muted-foreground font-bold flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" /> {new Date(item.createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
          </span>
          <Button 
            variant={isFull ? "secondary" : "default"}
            disabled={isFull}
            size="sm" 
            className={`h-8 px-4 rounded-lg font-bold text-xs transition-all ${isFull ? 'bg-muted text-muted-foreground' : 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-md group-hover:scale-105'}`}
          >
            {isFull ? 'Tutup' : 'Lihat Detail'}
          </Button>
        </div>
      </div>
      
      <DialogContent className="max-w-[calc(100%-2rem)] sm:max-w-2xl max-h-[90vh] overflow-y-auto p-0 border-0 rounded-3xl no-scrollbar">
        <div className="bg-emerald-500/10 p-4 md:p-5 flex flex-col gap-2.5 shrink-0">
          <div className="flex items-center gap-1.5">
             <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-black ${isFull ? 'bg-red-500/10 text-red-600' : 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-400'}`}>
                {isFull ? <span className="h-1.5 w-1.5 rounded-full bg-red-500"></span> : <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-pulse"></span>}
                {isFull ? 'KUOTA PENUH' : 'TERBUKA'}
             </span>
             <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-black bg-blue-500/10 text-blue-700 dark:text-blue-400">
                <Users className="h-3 w-3" /> TOTAL KUOTA: {item.kuota} (SISA {slotsLeft})
             </span>
          </div>
          <DialogTitle className="text-lg md:text-xl font-black text-emerald-950 dark:text-emerald-50 leading-tight">
            {item.posisi}
          </DialogTitle>
          <div className="flex items-center gap-1.5 text-emerald-800 dark:text-emerald-200 font-bold text-xs">
            <Building2 className="h-3.5 w-3.5" />
            <span>{item.dinas.namaDinas}</span>
          </div>
        </div>
        
        <div className="p-4 md:p-5 bg-background">
          <div className="mb-5">
            <h4 className="text-[11px] font-black uppercase tracking-wider text-muted-foreground mb-1.5">Deskripsi Pekerjaan</h4>
            <div className="text-[13px] text-foreground font-medium leading-relaxed whitespace-pre-wrap">
              {item.deskripsi}
            </div>
          </div>
          
          {!isFull && (
            <div className="mb-6">
              {isProfileComplete ? (
                <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 flex items-center gap-3">
                  <CheckCircle2 className="h-7 w-7 text-emerald-500 shrink-0" />
                  <div>
                    <h4 className="text-sm font-bold text-emerald-600 dark:text-emerald-400">Profil Anda Sudah Lengkap</h4>
                    <p className="text-xs text-emerald-600/80 mt-0.5">CV, Surat Pengantar, dan KTP Anda siap dikirimkan secara otomatis.</p>
                  </div>
                </div>
              ) : (
                <div className="bg-destructive/10 border border-destructive/20 rounded-xl p-4 flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
                  <AlertTriangle className="h-8 w-8 text-destructive shrink-0" />
                  <div>
                    <h4 className="text-sm font-bold text-destructive">Profil Belum Lengkap!</h4>
                    <p className="text-xs text-destructive/80 mt-1">Lengkapi Biodata, CV, Surat Pengantar, dan KTP di halaman Profil sebelum melamar.</p>
                  </div>
                  <Link href="/mahasiswa/profile" onClick={() => setIsOpen(false)} className="shrink-0">
                    <Button variant="outline" size="sm" className="border-destructive/30 text-destructive hover:bg-destructive/20">
                      Lengkapi Profil
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-border/60">
            <Button variant="outline" onClick={() => setIsOpen(false)} className="w-full sm:w-auto h-9 px-5 rounded-md text-xs font-bold">
              Batal
            </Button>
            <Button 
              disabled={isFull || !isProfileComplete || loading} 
              onClick={handleLamar}
              className={`w-full sm:w-auto h-9 px-5 rounded-md text-xs font-bold ${isFull ? 'bg-muted text-muted-foreground' : 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-md'}`}
            >
              {isFull ? 'Posisi Sudah Penuh' : (loading ? 'Memproses...' : 'Kirim Lamaran Sekarang')}
              {!isFull && !loading && <ArrowRight className="h-3.5 w-3.5 ml-1.5" />}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
