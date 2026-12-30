"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Clock, Search, CheckCircle2, XCircle, MessageSquareQuote, FileText, CreditCard } from "lucide-react";

export function PendaftaranDetailModal({ p }: { p: any }) {
  const [isOpen, setIsOpen] = useState(false);

  const steps = [
    { id: 'PENDING', label: 'Terkirim', icon: Clock },
    { id: 'REVIEW', label: 'Review', icon: Search },
    { id: 'FINAL', label: p.status === 'DITOLAK' ? 'Ditolak' : p.status === 'DIBATALKAN' ? 'Dibatalkan' : 'Diterima', icon: p.status === 'DITOLAK' || p.status === 'DIBATALKAN' ? XCircle : CheckCircle2 },
  ];
  
  let currentStep = 0;
  if (p.status === 'REVIEW') currentStep = 1;
  if (p.status === 'DITERIMA' || p.status === 'SELESAI' || p.status === 'DITOLAK' || p.status === 'DIBATALKAN') currentStep = 2;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger 
        render={<Button variant="outline" className="w-full mt-4 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 hover:text-emerald-800 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-800" />}
      >
        Lihat Detail Status & Catatan
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] p-0 overflow-hidden">
        <DialogHeader className="p-6 pb-2">
          <DialogTitle>Detail Status Pendaftaran</DialogTitle>
        </DialogHeader>
        
        <div className="p-6 pt-2 max-h-[80vh] overflow-y-auto">
          {/* Progress Bar */}
          <div className="relative mt-8 mb-10 w-full max-w-sm mx-auto">
            <div className="absolute top-1/2 left-0 w-full h-1 bg-muted -translate-y-1/2 rounded-full overflow-hidden">
              <div 
                className={`h-full transition-all duration-1000 ease-out ${
                  p.status === 'DITOLAK' || p.status === 'DIBATALKAN' ? 'bg-red-500' : 'bg-emerald-500'
                }`}
                style={{ width: `${(currentStep / 2) * 100}%` }}
              />
            </div>
            <div className="relative flex justify-between">
              {steps.map((step, idx) => {
                const Icon = step.icon;
                const isCompleted = idx <= currentStep;
                const isCurrent = idx === currentStep;
                const isRejected = (p.status === 'DITOLAK' || p.status === 'DIBATALKAN') && idx === 2;

                return (
                  <div key={step.id} className="flex flex-col items-center group/step">
                    <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center border-2 transition-all duration-500 z-10 ${
                      isRejected ? "bg-red-500 border-red-500 text-white shadow-lg shadow-red-500/20" :
                      isCompleted ? "bg-emerald-500 border-emerald-500 text-white shadow-lg shadow-emerald-500/20" :
                      "bg-card border-muted-foreground/30 text-muted-foreground"
                    } ${isCurrent ? "ring-4 ring-background scale-110" : "scale-100"}`}>
                      <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </div>
                    <span className={`absolute -bottom-6 text-[10px] sm:text-[11px] font-bold whitespace-nowrap transition-colors duration-500 ${
                      isRejected ? "text-red-700 dark:text-red-400" :
                      isCompleted ? "text-foreground" : "text-muted-foreground"
                    }`}>
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Content: Catatan Dinas */}
          <div className="bg-muted/30 p-5 rounded-xl border border-border/50 relative overflow-hidden mb-4">
            <div className="relative z-10">
              <div className="flex items-center gap-1.5 mb-3">
                <div className="p-1.5 rounded-md bg-emerald-500/10 text-emerald-500">
                  <MessageSquareQuote className="w-3.5 h-3.5" />
                </div>
                <h3 className="text-[13px] font-bold text-foreground">Catatan Instansi</h3>
              </div>
              {p.catatanDinas ? (
                <div className="relative">
                  <p className="text-[13px] text-foreground/90 font-medium leading-relaxed bg-background/50 border border-border/50 p-3 rounded-lg shadow-sm backdrop-blur-sm">
                    "{p.catatanDinas}"
                  </p>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-3 text-center">
                  <Clock className="w-6 h-6 text-muted-foreground/40 mb-1.5" aria-hidden="true" />
                  <p className="text-[11px] text-muted-foreground italic font-medium">
                    Belum ada catatan atau tanggapan dari pihak instansi.
                  </p>
                </div>
              )}
            </div>
          </div>
          
          {/* Kesbangpol Section */}
          {p.status === "DITERIMA" && (
            <div className="border border-border/50 rounded-xl p-5 relative z-10 bg-card">
              <div className="flex items-center gap-1.5 mb-3">
                <div className="p-1.5 rounded-md bg-indigo-500/10 text-indigo-500">
                  <FileText className="w-3.5 h-3.5" />
                </div>
                <h3 className="text-[13px] font-bold text-foreground">Perizinan Kesbangpol</h3>
              </div>
              
              <div className="mb-3 bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 p-2.5 rounded-lg flex items-start gap-2">
                <Clock className="w-4 h-4 shrink-0 mt-0.5" />
                <p className="text-[11px] leading-relaxed">
                  <strong>Perhatian:</strong> Magang baru bisa dimulai jika Surat Pengantar dari Kesbangpol sudah diterbitkan.
                </p>
              </div>
              
              {p.perizinanKesbangpol ? (
                <div className="bg-background/50 border border-border/50 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-muted-foreground">Status</span>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded border ${
                      p.perizinanKesbangpol.status === "PENDING" ? "bg-amber-500/10 text-amber-800 dark:text-amber-400 border-amber-500/20" :
                      p.perizinanKesbangpol.status === "REVIEW" ? "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20" :
                      p.perizinanKesbangpol.status === "DISETUJUI" ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20" :
                      "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20"
                    }`}>
                      {p.perizinanKesbangpol.status}
                    </span>
                  </div>
                  {p.perizinanKesbangpol.status === "DISETUJUI" && p.perizinanKesbangpol.fileSuratDinasKesbangpol && (
                    <a 
                      href={p.perizinanKesbangpol.fileSuratDinasKesbangpol?.trim() === "TERVERIFIKASI_SISTEM" ? `/dokumen/surat-izin-kesbangpol/${p.id}` : p.perizinanKesbangpol.fileSuratDinasKesbangpol} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="mt-2 block w-full text-center text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-md transition-colors"
                    >
                      Unduh Surat Pengantar
                    </a>
                  )}
                  {p.perizinanKesbangpol.status === "DITOLAK" && p.perizinanKesbangpol.catatan && (
                    <p className="text-xs text-red-600 mt-2 p-2 bg-red-50 rounded-md border border-red-100">
                      Alasan Penolakan: {p.perizinanKesbangpol.catatan}
                    </p>
                  )}
                </div>
              ) : (
                <div className="bg-background/50 border border-border/50 rounded-lg p-4 text-center">
                  <div className="w-8 h-8 rounded-full bg-indigo-500/10 text-indigo-500 flex items-center justify-center mx-auto mb-2 animate-pulse">
                    <Clock className="w-4 h-4" />
                  </div>
                  <p className="text-[11px] font-medium text-foreground mb-1">
                    Diproses Otomatis
                  </p>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    Berkas pengajuan Izin Kesbangpol Anda sedang diteruskan dan diproses secara otomatis oleh sistem.
                  </p>
                </div>
              )}

              {/* ID Card Button */}
              <div className="mt-3 pt-3 border-t border-border/50">
                <a
                  href={`/dokumen/id-card/${p.userId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full text-center text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 rounded-lg transition-colors shadow-sm"
                >
                  <CreditCard className="w-3.5 h-3.5" /> Cetak ID Card Peserta Magang
                </a>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
