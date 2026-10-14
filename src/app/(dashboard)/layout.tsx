import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Sidebar from "./sidebar";
import Header from "./header";
import MaintenanceView from "@/components/maintenance-view";
import { getSystemConfig } from "@/app/actions/settings";
import { Mail, Phone } from "lucide-react";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }
  
  const config = await getSystemConfig();

  if (config?.isMaintenanceMode && session.user.role !== "SUPER_ADMIN") {
    return <MaintenanceView />;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground font-sans selection:bg-emerald-500 selection:text-white transition-colors duration-300">
      <Sidebar 
        role={session.user.role} 
        appLogo={config?.appLogo} 
        appName={config?.appName}
        appSubTitle={config?.appSubTitle}
        footerText={config?.footerText}
      />
      <div className="flex flex-col flex-1 w-full overflow-hidden">
        <Header user={session.user} appLogo={config?.appLogo} />
        <main className="flex-1 overflow-y-auto bg-muted/30 flex flex-col">
          <div className="flex-1 p-4 md:p-6 lg:p-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {children}
          </div>
          <footer className="w-full py-4 px-6 mt-auto border-t border-border/50 bg-background/30 backdrop-blur-sm">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <p className="text-xs font-medium text-muted-foreground/80 text-center md:text-left">
                {config?.footerText || "Pemkab Bekasi Magang Portal © 2026"}
              </p>
              
              <div className="flex flex-wrap justify-center items-center gap-4 text-xs font-medium text-muted-foreground/80">
                {(config?.contactEmail || config?.contactPhone) && (
                  <span className="hidden md:inline-block opacity-70">Pusat Bantuan:</span>
                )}
                
                {config?.contactEmail && (
                  <a href={`mailto:${config.contactEmail}`} className="flex items-center gap-1.5 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">
                    <Mail className="h-3.5 w-3.5" />
                    <span>{config.contactEmail}</span>
                  </a>
                )}
                
                {config?.contactPhone && (
                  <a href={`https://wa.me/${config.contactPhone.replace(/[^0-9]/g, '')}`} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">
                    <Phone className="h-3.5 w-3.5" />
                    <span>{config.contactPhone}</span>
                  </a>
                )}
              </div>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}
