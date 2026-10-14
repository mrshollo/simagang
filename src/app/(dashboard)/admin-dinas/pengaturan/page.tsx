import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { Settings } from "lucide-react";
import PengaturanClient from "./pengaturan-client";

export default async function PengaturanDinasPage() {
  const session = await getServerSession(authOptions);

  if (!session || !["ADMIN_DINAS", "ADMIN_KESBANGPOL"].includes(session.user.role)) {
    redirect("/login");
  }

  const dinas = await prisma.dinas.findUnique({
    where: { id: session.user.dinasId as string }
  });

  if (!dinas) {
    redirect("/login");
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-10">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-indigo-100 dark:bg-indigo-900/50 rounded-xl">
          <Settings className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Pengaturan Instansi</h1>
          <p className="text-muted-foreground text-sm">
            Atur format penomoran surat dan detail lainnya untuk {dinas.namaDinas}
          </p>
        </div>
      </div>

      <PengaturanClient dinas={dinas} />
    </div>
  );
}
