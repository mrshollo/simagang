import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { AdminManagementClient } from "./admin-management-client";

export default async function KelolaAdminPage() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "SUPER_ADMIN") {
    redirect("/login");
  }

  const admins = await prisma.user.findMany({
    where: { role: { in: ["SUPER_ADMIN", "ADMIN_DINAS", "ADMIN_KESBANGPOL"] } },
    orderBy: { createdAt: "desc" },
    include: { dinas: { select: { namaDinas: true } } }
  });

  const dinasList = await prisma.dinas.findMany({
    select: { id: true, namaDinas: true },
    orderBy: { namaDinas: "asc" }
  });

  return (
    <div className="space-y-8 w-full max-w-none pb-10">
      <AdminManagementClient users={admins as any} dinasList={dinasList} />
    </div>
  );
}
