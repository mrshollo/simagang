import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getSemuaPerizinanKesbangpol } from "@/app/actions/kesbangpol";
import { PerizinanTable } from "./perizinan-table";

export default async function AdminKesbangpolPerizinan() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "ADMIN_KESBANGPOL") {
    redirect("/login");
  }

  const res = await getSemuaPerizinanKesbangpol();
  const data = res.success ? res.data : [];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Verifikasi Izin Magang</h1>
        <p className="text-sm text-muted-foreground mt-1">Kelola dan verifikasi dokumen pengajuan mahasiswa.</p>
      </div>

      <PerizinanTable initialData={data || []} />
    </div>
  );
}
