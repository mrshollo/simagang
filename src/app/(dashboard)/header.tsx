"use client";

import { useState, useEffect } from "react";
import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { LogOut, Bell, User, Menu, History, CheckCircle2 } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import Sidebar from "./sidebar";
import { getNotifications, getUnreadNotificationCount, markAsRead, markAllAsRead } from "@/app/actions/notification";

import { useSession } from "next-auth/react";
import Link from "next/link";
import Image from "next/image";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type HeaderProps = {
  user: {
    id: string;
    name?: string | null;
    email?: string | null;
    role?: string;
    image?: string | null;
  };
  appLogo?: string | null;
};

export default function Header({ user: initialUser, appLogo }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { data: session } = useSession();
  const user = session?.user || initialUser;

  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (user) {
      getNotifications().then(setNotifications);
      getUnreadNotificationCount().then(setUnreadCount);
    }
  }, [user]);

  const handleMarkAsRead = async (id: string, link?: string) => {
    await markAsRead(id);
    setNotifications(notifications.map(n => n.id === id ? { ...n, isRead: true } : n));
    setUnreadCount(prev => Math.max(0, prev - 1));
    if (link) {
      window.location.href = link;
    }
  };

  const handleMarkAll = async () => {
    await markAllAsRead();
    setNotifications(notifications.map(n => ({ ...n, isRead: true })));
    setUnreadCount(0);
  };

  return (
    <>
      <header className="h-20 flex items-center justify-between border-b border-border bg-card px-4 md:px-6 text-foreground z-10">
        <div className="flex items-center gap-3">
          <div className="md:hidden shrink-0">
            <Button variant="ghost" size="icon" aria-label="Buka menu navigasi" onClick={() => setMobileMenuOpen(true)}>
              <Menu className="h-5 w-5" aria-hidden="true" />
            </Button>
          </div>
          <div className="h-10 w-10 rounded-full bg-muted border border-border max-md:hidden flex items-center justify-center text-muted-foreground font-bold shrink-0 overflow-hidden relative">
            {user.image ? (
              <Image src={user.image} alt="Foto profil pengguna" fill sizes="40px" className="object-cover" />
            ) : (
              <User className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            )}
          </div>
          <div className="max-md:hidden md:block truncate max-w-[150px] lg:max-w-[200px]">
            <p className="text-sm font-semibold text-foreground leading-tight truncate">
              {user.name || "Pengguna Portal"}
            </p>
            <p className="text-xs text-muted-foreground truncate">{user.email}</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 md:gap-3 shrink-0">
          <ThemeToggle />
          
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label={unreadCount > 0 ? `Notifikasi (${unreadCount} belum dibaca)` : "Notifikasi"}
              className="inline-flex items-center justify-center shrink-0 h-9 w-9 text-muted-foreground hover:text-foreground hover:bg-muted rounded-xl relative outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
              {unreadCount > 0 && (
                <span className="absolute top-2 right-2 h-2.5 w-2.5 flex items-center justify-center rounded-full bg-red-500 text-[10px] text-white font-bold animate-pulse" aria-hidden="true">
                </span>
              )}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80 rounded-xl p-0 overflow-hidden">
              <div className="flex items-center justify-between p-4 pb-2 border-b border-border/50 bg-muted/20">
                <span className="font-bold text-sm">Notifikasi</span>
                {unreadCount > 0 && (
                  <Button variant="ghost" size="sm" onClick={handleMarkAll} className="h-7 text-[11px] px-2 text-emerald-600 hover:text-emerald-700">
                    Tandai dibaca
                  </Button>
                )}
              </div>
              <div className="max-h-[300px] overflow-y-auto">
                {notifications.length > 0 ? (
                  <div className="flex flex-col">
                    {notifications.map((n) => (
                      <div 
                        key={n.id} 
                        onClick={() => handleMarkAsRead(n.id, n.link)}
                        className={`p-4 border-b border-border/50 cursor-pointer hover:bg-muted/50 transition-colors flex items-start gap-3 ${!n.isRead ? 'bg-emerald-500/5' : ''}`}
                      >
                        <div className={`mt-0.5 w-2 h-2 rounded-full shrink-0 ${!n.isRead ? 'bg-emerald-500' : 'bg-transparent'}`}></div>
                        <div className="flex-1 space-y-1">
                          <p className={`text-[13px] ${!n.isRead ? 'font-semibold text-foreground' : 'font-medium text-muted-foreground'}`}>{n.title}</p>
                          <p className="text-[11px] text-muted-foreground line-clamp-2 leading-relaxed">{n.message}</p>
                          <p className="text-[10px] text-muted-foreground pt-1">
                            {new Date(n.createdAt).toLocaleDateString("id-ID", { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-8 text-center text-sm text-muted-foreground flex flex-col items-center gap-2">
                    <Bell className="h-8 w-8 text-muted-foreground/30" />
                    <p>Belum ada notifikasi baru untuk Anda saat ini.</p>
                  </div>
                )}
              </div>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            variant="outline"
            size="sm"
            onClick={async () => {
              try {
                const { logAuthActivity } = await import("@/app/actions/auth-log");
                await logAuthActivity("LOGOUT", window.navigator.userAgent);
              } catch (e) {
                console.error("Failed to log logout activity", e);
              }
              signOut({ callbackUrl: "/" });
            }}
            className="border-border bg-card hover:bg-red-500/10 hover:border-red-500/30 text-muted-foreground hover:text-red-600 dark:hover:text-red-400 rounded-xl gap-2 text-xs font-medium px-2 md:px-3"
            aria-label="Keluar dari akun"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Keluar</span>
          </Button>
        </div>
      </header>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[100] max-md:flex md:hidden">
          <div className="fixed inset-0 bg-background/80 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative z-[100] flex h-full bg-card shadow-2xl animate-in slide-in-from-left duration-300">
            <Sidebar role={user.role} isMobile onClose={() => setMobileMenuOpen(false)} appLogo={appLogo} />
          </div>
        </div>
      )}
    </>
  );
}
