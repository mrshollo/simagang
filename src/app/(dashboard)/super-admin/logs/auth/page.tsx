import { getAllAuthLogs } from "@/app/actions/auth-log";
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from "@/components/ui/table";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, MonitorSmartphone, Globe, CalendarClock } from "lucide-react";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export const metadata = {
  title: "Log Autentikasi | SIMAGANG",
};

export default async function AuthLogsPage() {
  const session = await getServerSession(authOptions);
  
  if (!session || session.user.role !== "SUPER_ADMIN") {
    redirect("/");
  }

  const { data: logs } = await getAllAuthLogs(100);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
          <ShieldCheck className="h-7 w-7 text-emerald-500" />
          Log Autentikasi Sistem
        </h1>
        <p className="text-muted-foreground mt-1">
          Pantau riwayat masuk dan keluar seluruh pengguna sistem.
        </p>
      </div>

      <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead className="w-[180px]">Waktu</TableHead>
                <TableHead>Pengguna</TableHead>
                <TableHead>Aksi</TableHead>
                <TableHead>IP Address</TableHead>
                <TableHead>Perangkat / Browser</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">
                    Belum ada riwayat aktivitas.
                  </TableCell>
                </TableRow>
              ) : (
                logs?.map((log) => (
                  <TableRow key={log.id} className="hover:bg-muted/30">
                    <TableCell>
                      <div className="flex items-center gap-2 text-sm">
                        <CalendarClock className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">
                          {format(new Date(log.createdAt), "dd MMM yyyy, HH:mm", { locale: id })}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-semibold">{log.user.namaLengkap}</span>
                        <span className="text-xs text-muted-foreground">{log.user.email}</span>
                        <span className="text-[10px] mt-0.5 bg-muted px-1.5 py-0.5 rounded-md w-fit font-medium">
                          {log.user.role}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={log.action === "LOGIN" ? "default" : "destructive"} className={log.action === "LOGIN" ? "bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 border-emerald-200" : ""}>
                        {log.action}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5 text-sm">
                        <Globe className="h-3.5 w-3.5 text-muted-foreground" />
                        {log.ipAddress || "-"}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-start gap-1.5 text-xs text-muted-foreground max-w-[250px]">
                        <MonitorSmartphone className="h-4 w-4 shrink-0 mt-0.5" />
                        <span className="truncate" title={log.userAgent || ""}>
                          {log.userAgent || "-"}
                        </span>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
