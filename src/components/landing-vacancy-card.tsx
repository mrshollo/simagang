"use client";

import { useState } from "react";
import Link from "next/link";
import { Building2, Clock, Users, ArrowRight, Sparkles, Share2, Check, ExternalLink, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export interface LandingVacancyCardProps {
  item: {
    id: string;
    posisi: string;
    deskripsi: string;
    kuota: number;
    createdAt: Date;
    dinas: {
      id?: string;
      namaDinas: string;
      logo?: string | null;
      kodeInstansi?: string | null;
    };
    _count?: {
      pendaftaran: number;
    };
  };
}

export function LandingVacancyCard({ item }: LandingVacancyCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  
  const acceptedCount = item._count?.pendaftaran || 0;
  const slotsLeft = Math.max(0, item.kuota - acceptedCount);
  const isFull = slotsLeft === 0;
  const occupancyPercentage = Math.min(100, Math.round((acceptedCount / item.kuota) * 100));

  const handleCopyLink = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (typeof window !== "undefined") {
      const url = `${window.location.origin}/lowongan?posisi=${encodeURIComponent(item.posisi)}`;
      navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <div
        onClick={() => setIsOpen(true)}
        className={`group relative bg-card/85 backdrop-blur-xl border ${
          isFull
            ? 'border-red-500/20 hover:border-red-500/40 shadow-sm'
            : 'border-border/70 hover:border-emerald-500/50 hover:shadow-2xl hover:shadow-emerald-500/10'
        } rounded-3xl p-5 md:p-6 transition-all duration-300 hover:-translate-y-1.5 flex flex-col justify-between cursor-pointer text-left min-w-0 overflow-hidden`}
      >
        {/* Subtle decorative top highlight */}
        <div className={`absolute top-0 inset-x-0 h-1 bg-gradient-to-r ${
          isFull 
            ? 'from-red-500/40 via-red-500/20 to-transparent' 
            : 'from-emerald-500 via-teal-400 to-cyan-500 opacity-60 group-hover:opacity-100'
        } transition-opacity duration-300`} />

        <div className="min-w-0 flex-1">
          {/* Top Row: Dinas Avatar/Logo + Status Badges */}
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2.5 min-w-0">
              {item.dinas.logo ? (
                <img
                  src={item.dinas.logo}
                  alt={item.dinas.namaDinas}
                  className="h-10 w-10 rounded-xl object-contain bg-background/90 p-1.5 border border-border/70 shadow-sm shrink-0"
                />
              ) : (
                <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-emerald-500/15 to-cyan-500/15 border border-emerald-500/25 flex items-center justify-center text-emerald-600 dark:text-emerald-400 font-black text-xs shrink-0 shadow-sm">
                  <Building2 className="h-5 w-5" />
                </div>
              )}
              <div className="min-w-0">
                <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block truncate">
                  {item.dinas.kodeInstansi || "INSTANSI PEMKAB"}
                </span>
                <span className="text-xs font-semibold text-foreground/80 line-clamp-1">
                  {item.dinas.namaDinas}
                </span>
              </div>
            </div>

            <div className="shrink-0 flex items-center gap-1.5">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-black tracking-wide border ${
                  isFull
                    ? 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20'
                    : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20'
                }`}
              >
                {isFull ? (
                  <span className="h-1.5 w-1.5 rounded-full bg-red-500"></span>
                ) : (
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                )}
                {isFull ? 'PENUH' : 'TERBUKA'}
              </span>
            </div>
          </div>

          {/* Job Title */}
          <h3 className="text-lg md:text-xl font-black text-foreground leading-snug mb-2 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors line-clamp-2">
            {item.posisi}
          </h3>

          {/* Job Description Snippet */}
          <p className="text-xs md:text-sm text-muted-foreground line-clamp-2 leading-relaxed font-normal mb-4">
            {item.deskripsi}
          </p>

          {/* Mini Quota Progress Meter */}
          <div className="bg-muted/40 rounded-2xl p-3 border border-border/50 space-y-2 mb-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground font-medium flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                Kuota Peserta
              </span>
              <span className={`font-black ${
                isFull 
                  ? 'text-red-700 dark:text-red-400' 
                  : slotsLeft <= 2 
                  ? 'text-amber-700 dark:text-amber-400' 
                  : 'text-emerald-700 dark:text-emerald-400'
              }`}>
                {isFull ? '0 Tersisa' : `Sisa ${slotsLeft} dari ${item.kuota}`}
              </span>
            </div>

            {/* Progress Bar */}
            <div className="h-2 w-full bg-muted/90 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  isFull
                    ? 'bg-red-500 w-full'
                    : slotsLeft <= 2
                    ? 'bg-gradient-to-r from-amber-400 to-orange-500'
                    : 'bg-gradient-to-r from-emerald-500 to-teal-400'
                }`}
                style={{ width: `${Math.max(10, occupancyPercentage)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Bottom Metadata & Action CTA */}
        <div className="mt-4 pt-3.5 border-t border-border/60 flex items-center justify-between gap-2">
          <span className="text-[11px] text-muted-foreground font-semibold flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-muted-foreground/80" />
            {new Date(item.createdAt).toLocaleDateString("id-ID", {
              day: "numeric",
              month: "short",
              year: "numeric"
            })}
          </span>

          <Button 
            variant="ghost"
            size="sm" 
            className={`h-8 px-3.5 rounded-xl font-bold text-xs gap-1.5 transition-all group-hover:translate-x-0.5 ${
              isFull 
                ? 'text-muted-foreground hover:bg-muted' 
                : 'text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/10'
            }`}
          >
            <span>Detail</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
      
      {/* Modern Detail Dialog */}
      <DialogContent className="max-w-[calc(100%-2rem)] sm:max-w-2xl max-h-[90vh] overflow-y-auto p-0 border border-border/60 rounded-3xl no-scrollbar bg-card shadow-2xl">
        {/* Header Hero Banner */}
        <div className="relative bg-gradient-to-br from-emerald-500/15 via-teal-500/10 to-cyan-500/15 p-6 border-b border-border/60">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black border ${
                  isFull
                    ? 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20'
                    : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                }`}
              >
                {isFull ? (
                  <span className="h-2 w-2 rounded-full bg-red-500"></span>
                ) : (
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                )}
                {isFull ? 'KUOTA PENUH' : 'TERBUKA'}
              </span>

              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-blue-500/10 text-blue-700 dark:text-blue-300 border border-blue-500/20">
                <Users className="h-3.5 w-3.5" /> Total Kuota: {item.kuota} (Sisa {slotsLeft})
              </span>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={handleCopyLink}
              className="h-8 rounded-xl text-xs gap-1.5 bg-background/60 hover:bg-background border-border/60"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Share2 className="h-3.5 w-3.5" />}
              <span>{copied ? 'Tersalin' : 'Bagikan'}</span>
            </Button>
          </div>

          <DialogTitle className="text-xl sm:text-2xl font-black text-foreground leading-tight mb-2">
            {item.posisi}
          </DialogTitle>

          <div className="flex items-center gap-2 text-muted-foreground font-semibold text-xs sm:text-sm">
            <Building2 className="h-4 w-4 text-emerald-500 shrink-0" />
            <span>{item.dinas.namaDinas}</span>
          </div>
        </div>
        
        {/* Modal Body Content */}
        <div className="p-6 space-y-6">
          {/* Highlight badges */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="p-3 rounded-2xl bg-muted/40 border border-border/50 text-left">
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block mb-0.5">Sisa Kuota</span>
              <span className="text-sm font-extrabold text-foreground">{slotsLeft} Mahasiswa</span>
            </div>
            <div className="p-3 rounded-2xl bg-muted/40 border border-border/50 text-left">
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block mb-0.5">Total Diterima</span>
              <span className="text-sm font-extrabold text-foreground">{acceptedCount} Mahasiswa</span>
            </div>
            <div className="col-span-2 sm:col-span-1 p-3 rounded-2xl bg-muted/40 border border-border/50 text-left">
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block mb-0.5">Tanggal Dibuat</span>
              <span className="text-sm font-extrabold text-foreground">
                {new Date(item.createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
              </span>
            </div>
          </div>

          {/* Description */}
          <div>
            <h4 className="text-xs font-black uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
              Deskripsi & Persyaratan Posisi
            </h4>
            <div className="text-sm text-foreground/90 font-normal leading-relaxed whitespace-pre-wrap bg-muted/20 p-4 rounded-2xl border border-border/40">
              {item.deskripsi}
            </div>
          </div>

          {/* Info Notice */}
          <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-800 dark:text-emerald-300">
            <ShieldCheck className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
            <div className="leading-relaxed">
              <span className="font-bold">Pendaftaran 100% Gratis.</span> Untuk mengajukan lamaran magang ini, Anda cukup masuk dengan akun mahasiswa SIMAGANG. Jika belum memiliki akun, silakan mendaftar secara online.
            </div>
          </div>
          
          {/* Modal Actions */}
          <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-3 pt-4 border-t border-border/60">
            <Button
              variant="ghost"
              onClick={() => setIsOpen(false)}
              className="w-full sm:w-auto rounded-xl text-xs font-bold text-muted-foreground"
            >
              Tutup
            </Button>

            <Link href="/login" className="w-full sm:w-auto">
              <Button 
                disabled={isFull} 
                className={`w-full sm:w-auto h-11 px-6 rounded-xl text-xs font-bold shadow-lg gap-2 ${
                  isFull 
                    ? 'bg-muted text-muted-foreground' 
                    : 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white shadow-emerald-500/25'
                }`}
              >
                {isFull ? 'Posisi Kuota Penuh' : 'Lamar Posisi Sekarang'}
                {!isFull && <ArrowRight className="h-4 w-4" />}
              </Button>
            </Link>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

