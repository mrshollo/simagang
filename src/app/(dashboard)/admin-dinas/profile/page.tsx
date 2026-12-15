import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import AdminProfileClient from "./admin-profile-client";

export default async function AdminDinasProfilePage() {
  const session = await getServerSession(authOptions);

  if (!session || !["ADMIN_DINAS", "ADMIN_KESBANGPOL"].includes(session.user.role)) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      dinas: true,
    },
  });

  if (!user) {
    redirect("/login");
  }

  const recentLogins = await prisma.authLog.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 5,
  });

  return <AdminProfileClient user={user} recentLogins={recentLogins} />;
}
