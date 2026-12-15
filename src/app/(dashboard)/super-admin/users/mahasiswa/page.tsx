import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { MahasiswaManagementClient } from "./mahasiswa-management-client";
import { PaginationControls } from "@/components/pagination-controls";

export default async function KelolaMahasiswaPage(props: { searchParams: Promise<{ page?: string }> }) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "SUPER_ADMIN") {
    redirect("/login");
  }

  const searchParams = await props.searchParams;
  const page = Math.max(1, parseInt(searchParams?.page || "1") || 1);
  const limit = 10;
  const skip = (page - 1) * limit;

  const [totalCount, mahasiswa] = await Promise.all([
    prisma.user.count({ where: { role: "MAHASISWA" } }),
    prisma.user.findMany({
      where: { role: "MAHASISWA" },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        email: true,
        namaLengkap: true,
        role: true,
        asalKampus: true,
        jurusan: true,
        jenjangPendidikan: true,
        noTelp: true,
        nik: true,
        fotoProfile: true,
        statusMagang: true,
        createdAt: true,
        dinasId: true,
        dinas: { select: { namaDinas: true } },
        pendaftaran: {
          where: { status: "DITERIMA" },
          include: {
            lowongan: {
              include: { dinas: true }
            }
          },
          orderBy: { createdAt: "desc" },
          take: 1
        },
        _count: { select: { pendaftaran: true } },
      } as any,
      skip,
      take: limit
    })
  ]);

  const totalPages = Math.ceil(totalCount / limit);

  return (
    <div className="space-y-8 w-full max-w-none pb-10">
      <MahasiswaManagementClient users={mahasiswa as any} />
      {totalPages > 1 && (
        <PaginationControls currentPage={page} totalPages={totalPages} />
      )}
    </div>
  );
}
