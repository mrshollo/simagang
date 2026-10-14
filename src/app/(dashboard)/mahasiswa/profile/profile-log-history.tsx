"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { History, RotateCcw } from "lucide-react";
import { useState } from "react";
import { revertProfile } from "@/app/actions/profile";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";

const MySwal = withReactContent(Swal);

export function ProfileLogHistory({ logs }: { logs: any[] }) {
  const [isReverting, setIsReverting] = useState<string | null>(null);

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

  return (
    <Card className="bg-card border-border shadow-sm">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <History className="w-5 h-5 text-emerald-500" /> Riwayat Pembaruan Profil
        </CardTitle>
        <CardDescription>
          Berikut adalah histori pembaruan profil Anda. Anda dapat mengembalikan profil ke versi sebelumnya jika terjadi kesalahan.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {logs.length === 0 ? (
          <div className="text-center py-6 text-sm text-muted-foreground border-2 border-dashed rounded-lg">
            Belum ada riwayat pembaruan profil.
          </div>
        ) : (
          <div className="space-y-4">
            {logs.map((log) => {
              const date = new Date(log.createdAt).toLocaleString("id-ID", {
                dateStyle: "medium",
                timeStyle: "short",
              });
              
              // Cek apakah ini log revert
              let isRevertedLog = false;
              try {
                const dataBaru = JSON.parse(log.dataBaru);
                if (dataBaru.revertedFrom) isRevertedLog = true;
              } catch (e) {}

              return (
                <div key={log.id} className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 border rounded-lg hover:bg-muted/30 transition-colors gap-4">
                  <div>
                    <div className="font-semibold text-sm flex items-center gap-2">
                      Pembaruan pada {date}
                      {isRevertedLog && (
                        <span className="text-[10px] bg-amber-500/10 text-amber-600 px-2 py-0.5 rounded-full border border-amber-500/20 uppercase tracking-wider">
                          Revert
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground mt-1 line-clamp-1">
                      ID Log: {log.id}
                    </div>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => handleRevert(log.id)}
                    disabled={isReverting === log.id}
                    className="shrink-0"
                  >
                    {isReverting === log.id ? "Memproses..." : (
                      <>
                        <RotateCcw className="w-3.5 h-3.5 mr-2" /> Kembalikan
                      </>
                    )}
                  </Button>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
