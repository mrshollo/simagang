import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Briefcase, Building2, Users } from "lucide-react";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { LamarModal } from "./lamar-modal";

import { ClientSearch } from "../pendaftaran/client-search";
import { PaginationControls } from "@/components/pagination-controls";
import { DashboardVacancyCard } from "./dashboard-vacancy-card";

export default async function LowonganMahasiswaPage(props: { searchParams: Promise<{ q?: string, page?: string }> }) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "MAHASISWA") {
    redirect("/login");
  }

  const searchParams = await props.searchParams;
  const rawQ = searchParams?.q || "";
  const q = rawQ.substring(0, 50);
  
  const page = Math.max(1, parseInt(searchParams?.page || "1") || 1);
  const limit = 6;
  const skip = (page - 1) * limit;

  const whereCondition = { 
    isOpen: true,
    ...(q ? {
      OR: [
        { posisi: { contains: q, mode: 'insensitive' as const } },
        { dinas: { namaDinas: { contains: q, mode: 'insensitive' as const } } }
      ]
    } : {})
  };

  const [totalCount, lowonganList] = await Promise.all([
    prisma.lowongan.count({ where: whereCondition }),
    prisma.lowongan.findMany({
      where: whereCondition,
      include: { 
        dinas: true,
        _count: {
          select: {
            pendaftaran: {
              where: {
                status: "DITERIMA"
              }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit
    })
  ]);
  
  const totalPages = Math.ceil(totalCount / limit);

  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  const isProfileComplete = Boolean(user && user.nik && user.ttl && user.fileCv && user.fileSuratKampus && user.fileKtp && user.fileKtm);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4 w-full mb-6">
        <div className="text-left flex-1 min-w-[280px]">
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2 text-foreground">
            <Briefcase className="h-6 w-6 text-emerald-500" /> Cari Lowongan Magang
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Temukan kesempatan magang terbaik di dinas dan instansi pemerintahan.</p>
        </div>
        
        {/* Real-time Client Search Form */}
        <div className="w-full sm:w-auto sm:max-w-[320px] shrink-0">
          <ClientSearch initialQuery={q} />
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {lowonganList.length === 0 ? (
          <div className="col-span-full py-12 text-center text-muted-foreground border-2 border-dashed border-border rounded-xl">
            Saat ini belum ada lowongan magang yang tersedia.
          </div>
        ) : (
          lowonganList.map((l) => (
            <DashboardVacancyCard key={l.id} item={l as any} isProfileComplete={isProfileComplete} />
          ))
        )}
      </div>

      {totalPages > 1 && (
        <PaginationControls currentPage={page} totalPages={totalPages} />
      )}
    </div>
  );
}
