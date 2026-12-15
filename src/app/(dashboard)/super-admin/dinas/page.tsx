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
      <div className="flex flex-wrap items-center justify-between gap-4 mb-2 w-full">
        <div className="text-left flex-1 min-w-[260px]">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight flex items-center gap-2 text-foreground">
            <Building2 className="h-5 w-5 sm:h-6 sm:w-6 text-emerald-500 shrink-0" /> 
            <span>Manajemen Dinas</span>
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">Kelola data instansi, dinas, dan SKPD Kabupaten Bekasi.</p>
        </div>
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 sm:gap-3 w-full sm:w-auto shrink-0 justify-end">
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
