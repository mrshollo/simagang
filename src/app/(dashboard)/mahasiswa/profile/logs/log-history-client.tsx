"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { RotateCcw, ChevronLeft, ChevronRight } from "lucide-react";
import { revertProfile } from "@/app/actions/profile";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";

const MySwal = withReactContent(Swal);

export function LogHistoryClient({ logs }: { logs: any[] }) {
  const [isReverting, setIsReverting] = useState<string | null>(null);
  
  // Pagination state
  const itemsPerPage = 5;
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = Math.ceil(logs.length / itemsPerPage);
  
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentLogs = logs.slice(startIndex, startIndex + itemsPerPage);

  const handleRevert = async (logId: string) => {
    MySwal.fire({
      title: "Kembalikan ke versi ini?",
      text: "Profil Anda akan kembali ke data pada versi log ini.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Ya, Kembalikan",
      cancelButtonText: "Batal",
      confirmButtonColor: "#10b981",
    }).then(async (result) => {
      if (result.isConfirmed) {
        setIsReverting(logId);
        const res = await revertProfile(logId);
        setIsReverting(null);

        if (res.success) {
          MySwal.fire("Berhasil", "Profil berhasil dikembalikan.", "success").then(() => {
            window.location.reload();
          });
        } else {
          MySwal.fire("Gagal", res.error || "Gagal mengembalikan profil.", "error");
        }
      }
    });
  };

  if (logs.length === 0) {
    return (
      <div className="text-center py-12 text-sm text-muted-foreground">
        Belum ada riwayat pembaruan profil.
      </div>
    );
  }

  return (
    <div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-muted-foreground uppercase bg-muted/20 border-b border-border">
            <tr>
              <th className="px-6 py-4 font-semibold">Tanggal Pembaruan</th>
              <th className="px-6 py-4 font-semibold">Status / ID Log</th>
              <th className="px-6 py-4 font-semibold text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {currentLogs.map((log) => {
              const date = new Date(log.createdAt).toLocaleString("id-ID", {
                dateStyle: "medium",
                timeStyle: "short",
              });
              
              // Cek apakah ini log hasil revert atau update berkas
              let isRevertedLog = false;
              let fileLabel = "";
              try {
                const dataBaru = JSON.parse(log.dataBaru);
                if (dataBaru.revertedFrom) isRevertedLog = true;
                if (dataBaru.fileLabel) {
                  fileLabel = dataBaru.fileLabel;
                } else if (dataBaru.fileCv) {
                  fileLabel = "Curriculum Vitae (CV)";
                } else if (dataBaru.fileSuratKampus) {
                  fileLabel = "Surat Pengantar Kampus/Sekolah";
                } else if (dataBaru.fileKtp) {
                  fileLabel = "KTP";
                } else if (dataBaru.fileKtm) {
                  fileLabel = "KTM / Kartu Pelajar";
                } else if (dataBaru.fotoProfile && !dataBaru.namaLengkap) {
                  fileLabel = "Foto Profil";
                }
              } catch (e) {}

              return (
                <tr key={log.id} className="hover:bg-muted/10 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-medium text-foreground">{date}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-1 items-start">
                      {isRevertedLog ? (
                        <span className="text-[10px] bg-amber-500/10 text-amber-600 border border-amber-500/20 px-2 py-0.5 rounded-full uppercase tracking-wider font-bold">
                          Revert Action
                        </span>
                      ) : fileLabel ? (
                        <span className="text-[10px] bg-indigo-500/10 text-indigo-600 border border-indigo-500/20 px-2 py-0.5 rounded-full font-bold">
                          Pembaruan Berkas: {fileLabel}
                        </span>
                      ) : (
                        <span className="text-[10px] bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 px-2 py-0.5 rounded-full uppercase tracking-wider font-bold">
                          Update Biodata Profil
                        </span>
                      )}
                      <span className="text-xs text-muted-foreground font-mono">ID: {log.id.slice(-8)}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => handleRevert(log.id)}
                      disabled={isReverting === log.id}
                      className="shrink-0 font-medium"
                    >
                      {isReverting === log.id ? "Memproses..." : (
                        <>
                          <RotateCcw className="w-3.5 h-3.5 mr-2" /> Kembalikan
                        </>
                      )}
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between px-6 py-4 border-t border-border bg-muted/10">
          <div className="text-sm text-muted-foreground">
            Menampilkan <span className="font-medium">{startIndex + 1}</span> sampai <span className="font-medium">{Math.min(startIndex + itemsPerPage, logs.length)}</span> dari <span className="font-medium">{logs.length}</span> histori
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="h-8"
            >
              <ChevronLeft className="w-4 h-4 mr-1" /> Prev
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="h-8"
            >
              Next <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
