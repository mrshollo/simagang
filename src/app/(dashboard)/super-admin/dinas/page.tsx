import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2 } from "lucide-react";
import prisma from "@/lib/prisma";
import { DinasFormModal } from "./dinas-form-modal";
import { DinasManagementClient } from "./dinas-management-client";
import { DinasExportImport } from "./dinas-export-import";

export default async function ManajemenDinasPage() {
  const dinasList = await prisma.dinas.findMany({
    include: { _count: { select: { lowongan: true, admin: true } } },
    orderBy: { namaDinas: 'asc' }
  });

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-10">
      <div className="flex flex-row items-center justify-between gap-4 mb-2 w-full">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2 text-foreground">
            <Building2 className="h-6 w-6 text-emerald-500" /> Manajemen Dinas
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Kelola data instansi, dinas, dan SKPD Kabupaten Bekasi.</p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <DinasExportImport dinasList={dinasList} />
          <DinasFormModal />
        </div>
      </div>

      <div className="pt-4">
        <DinasManagementClient dinasList={dinasList} />
      </div>
    </div>
  );
}
