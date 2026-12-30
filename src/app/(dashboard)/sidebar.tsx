"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Users, Building2, Briefcase, FileText, ShieldCheck, UserCheck, GraduationCap, ChevronRight, X, History, ArrowRightLeft, Settings, HelpCircle, UserCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

type SidebarProps = {
  role?: string;
  isMobile?: boolean;
  onClose?: () => void;
  appLogo?: string | null;
  appName?: string;
  appSubTitle?: string;
  footerText?: string;
};

export default function Sidebar({ role, isMobile, onClose, appLogo, appName, appSubTitle, footerText }: SidebarProps) {
  const pathname = usePathname();

  let links = [];
  let roleBadge = { label: "Siswa / Mahasiswa", icon: GraduationCap, color: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20" };

  if (role === "SUPER_ADMIN") {
    roleBadge = { label: "Super Admin", icon: ShieldCheck, color: "bg-amber-500/10 text-amber-800 dark:text-amber-400 border-amber-500/20" };
    links = [
      { name: "Overview", href: "/super-admin", icon: LayoutDashboard },
      { name: "Kelola Admin", href: "/super-admin/users/admin", icon: Users },
      { name: "Kelola Mahasiswa", href: "/super-admin/users/mahasiswa", icon: GraduationCap },
      { name: "Manajemen Dinas", href: "/super-admin/dinas", icon: Building2 },
      { name: "Manajemen Lowongan", href: "/super-admin/lowongan", icon: Briefcase },
      { name: "Berkas Pendaftaran", href: "/super-admin/pendaftaran", icon: FileText },
      { name: "Log Autentikasi", href: "/super-admin/logs/auth", icon: History },
      { name: "Kelola FAQ", href: "/super-admin/faq", icon: HelpCircle },
      { name: "Pengaturan Sistem", href: "/super-admin/settings", icon: Settings },
    ];
  } else if (role === "ADMIN_DINAS") {
    roleBadge = { label: "Admin Dinas", icon: UserCheck, color: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20" };
    links = [
      { name: "Overview", href: "/admin-dinas", icon: LayoutDashboard },
      { name: "Lowongan Magang", href: "/admin-dinas/lowongan", icon: Briefcase },
      { name: "Berkas Pendaftaran", href: "/admin-dinas/pendaftaran", icon: FileText },
      { name: "Peserta Magang Aktif", href: "/admin-dinas/peserta-aktif", icon: GraduationCap },
      { name: "Permohonan Pindah", href: "/admin-dinas/permohonan-pindah", icon: ArrowRightLeft },
      { name: "Profil Saya", href: "/admin-dinas/profile", icon: UserCircle },
      { name: "Riwayat Login", href: "/admin-dinas/logs/auth", icon: History },
      { name: "Pengaturan Surat", href: "/admin-dinas/pengaturan", icon: Settings },
    ];
  } else if (role === "ADMIN_KESBANGPOL") {
    roleBadge = { label: "Admin Kesbangpol", icon: ShieldCheck, color: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-indigo-500/20" };
    links = [
      { name: "Overview Instansi", href: "/admin-dinas", icon: LayoutDashboard },
      { name: "Verifikasi Izin", href: "/admin-kesbangpol/perizinan", icon: ShieldCheck },
      { name: "Lowongan Instansi", href: "/admin-dinas/lowongan", icon: Briefcase },
      { name: "Berkas Pendaftaran", href: "/admin-dinas/pendaftaran", icon: FileText },
      { name: "Peserta Magang Aktif", href: "/admin-dinas/peserta-aktif", icon: GraduationCap },
      { name: "Permohonan Pindah", href: "/admin-dinas/permohonan-pindah", icon: ArrowRightLeft },
      { name: "Profil Saya", href: "/admin-dinas/profile", icon: UserCircle },
      { name: "Pengaturan Surat", href: "/admin-dinas/pengaturan", icon: Settings },
    ];
  } else {
    links = [
      { name: "Dashboard", href: "/mahasiswa", icon: LayoutDashboard },
      { name: "Cari Lowongan", href: "/mahasiswa/lowongan", icon: Briefcase },
      { name: "Status Pendaftaran", href: "/mahasiswa/pendaftaran", icon: FileText },
      { name: "Profil Saya", href: "/mahasiswa/profile", icon: Users },
      { name: "Riwayat Profil", href: "/mahasiswa/profile/logs", icon: History },
      { name: "Riwayat Pindah Divisi", href: "/mahasiswa/permohonan-pindah", icon: ArrowRightLeft },
      { name: "Riwayat Login", href: "/mahasiswa/logs/auth", icon: History },
    ];
  }
  const RoleIcon = roleBadge.icon;

  return (
    <aside className={cn(
      "bg-card border-r border-border shrink-0 flex-col text-muted-foreground transition-colors duration-300",
      !isMobile ? "max-md:hidden md:flex w-64" : "flex h-full w-[280px] max-w-[85vw]"
    )}>
      {/* Brand Header */}
      <div className="h-20 flex items-center px-6 border-b border-border/80 gap-3 justify-between">
        <div className="flex items-center gap-3">
          {appLogo ? (
            <div className="h-10 w-10 flex items-center justify-center shrink-0">
              <img src={appLogo} alt={appName || "Logo SIMAGANG"} width={40} height={40} className="max-h-full max-w-full object-contain drop-shadow-md" />
            </div>
          ) : (
            <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20 border border-emerald-400/30">
              <Building2 className="h-5 w-5 text-white" aria-hidden="true" />
            </div>
          )}
          <div className="flex flex-col">
            <span className="font-extrabold text-foreground text-lg tracking-tight leading-tight">{appName || "SIMAGANG"}</span>
            <span className="text-[9px] text-emerald-700 dark:text-emerald-400 font-bold uppercase tracking-widest">{appSubTitle || "Kab. Bekasi"}</span>
          </div>
        </div>
        {isMobile && onClose && (
          <Button variant="ghost" size="icon" aria-label="Tutup menu navigasi" onClick={onClose} className="h-8 w-8 text-muted-foreground">
            <X className="h-4 w-4" aria-hidden="true" />
          </Button>
        )}
      </div>

      {/* Role Badge Indicator */}
      <div className="px-4 py-4 border-b border-border">
        <div className={cn("flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold backdrop-blur-md", roleBadge.color)}>
          <RoleIcon className="h-4 w-4" />
          <span>{roleBadge.label}</span>
        </div>
      </div>

      {/* Navigation Items */}
      <nav aria-label="Navigasi dashboard" className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        <div className="px-3 text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">Menu Utama</div>
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => { if (isMobile && onClose) onClose(); }}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all group",
                isActive
                  ? "bg-gradient-to-r from-emerald-500/20 to-teal-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 shadow-sm"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              )}
            >
              <div className="flex items-center gap-3">
                <Icon className={cn("h-4 w-4 transition-colors", isActive ? "text-emerald-700 dark:text-emerald-400" : "text-muted-foreground group-hover:text-foreground")} aria-hidden="true" />
                <span>{link.name}</span>
              </div>
              {isActive && <ChevronRight className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />}
            </Link>
          );
        })}
      </nav>

    </aside>
  );
}
