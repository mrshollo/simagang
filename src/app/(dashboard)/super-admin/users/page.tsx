import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users } from "lucide-react";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { UserManagementClient } from "./user-management-client";
import { PaginationControls } from "@/components/pagination-controls";

export default async function ManajemenUsersPage(props: { searchParams: Promise<{ page?: string }> }) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "SUPER_ADMIN") {
    redirect("/login");
  }

  const searchParams = await props.searchParams;
  const page = Math.max(1, parseInt(searchParams?.page || "1") || 1);
  const limit = 10;
  const skip = (page - 1) * limit;

  const [totalCount, users] = await Promise.all([
    prisma.user.count(),
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      include: { dinas: { select: { namaDinas: true } } },
      skip,
      take: limit
    })
  ]);

  const totalPages = Math.ceil(totalCount / limit);

  const dinasList = await prisma.dinas.findMany({
    select: { id: true, namaDinas: true },
    orderBy: { namaDinas: "asc" }
  });

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <UserManagementClient users={users as any} dinasList={dinasList} />
      {totalPages > 1 && (
        <div className="pb-8">
          <PaginationControls currentPage={page} totalPages={totalPages} />
        </div>
      )}
    </div>
  );
}
