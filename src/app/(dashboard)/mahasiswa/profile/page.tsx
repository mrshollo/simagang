import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { UserCircle, History } from "lucide-react";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { ProfileForm } from "./profile-form";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function ProfilMahasiswaPage() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "MAHASISWA") {
    redirect("/login");
  }

  // Fetch the full profile from the database
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
  });

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2 text-foreground">
            <UserCircle className="h-6 w-6 text-emerald-500" /> Profil Mahasiswa
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Lengkapi data diri dan dokumen Anda sebelum mendaftar program magang.</p>
        </div>
      </div>

      <div className="mt-4">
        <ProfileForm user={user} />
      </div>
    </div>
  );
}
