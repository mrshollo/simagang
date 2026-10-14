import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { History, ArrowLeft } from "lucide-react";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { LogHistoryClient } from "./log-history-client";

export default async function ProfilLogsPage() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "MAHASISWA") {
    redirect("/login");
  }

  // Fetch the history logs
  const logs = await prisma.profileUpdateLog.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <Link href="/mahasiswa/profile" className="inline-flex items-center text-sm font-medium text-emerald-600 hover:text-emerald-700 hover:underline mb-4">
          <ArrowLeft className="mr-1 h-4 w-4" /> Kembali ke Profil
        </Link>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2 text-foreground">
          <History className="h-6 w-6 text-emerald-500" /> Riwayat Pembaruan Profil
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Berikut adalah histori pembaruan data profil dan dokumen Anda. Anda dapat mengembalikan data ke versi sebelumnya jika diperlukan.
        </p>
      </div>

      <Card className="bg-card/60 backdrop-blur-xl border-border/50 shadow-sm rounded-3xl overflow-hidden p-0 gap-0">
        <CardHeader className="border-b border-border/50 p-6">
          <CardTitle className="text-lg">Daftar Histori</CardTitle>
          <CardDescription>
            Menampilkan total {logs.length} catatan pembaruan.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <LogHistoryClient logs={logs} />
        </CardContent>
      </Card>
    </div>
  );
}
