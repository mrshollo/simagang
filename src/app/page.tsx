import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Building2, ArrowRight, CheckCircle2, Sparkles, Search, Users, Activity, Briefcase, ChevronRight, Zap, ChevronDown, BookOpen, ShieldCheck, Clock, Star, MapPin, GraduationCap, ArrowUpRight, Globe, Mail, Phone } from "lucide-react";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { ThemeToggle } from "@/components/theme-toggle";
import { ScrollToTop } from "@/components/scroll-to-top";
import { LandingVacancyCard } from "@/components/landing-vacancy-card";

import { getSystemConfig } from "@/app/actions/settings";

export default async function Home() {
  const session = await getServerSession(authOptions);

  if (session?.user) {
    if (session.user.role === "SUPER_ADMIN") redirect("/super-admin");
    if (session.user.role === "ADMIN_DINAS") redirect("/admin-dinas");
    if (session.user.role === "MAHASISWA") redirect("/mahasiswa");
    if (session.user.role === "ADMIN_KESBANGPOL") redirect("/admin-kesbangpol");
  }

  const config = await getSystemConfig();

  const lowonganPreview = await prisma.lowongan.findMany({
    where: { isOpen: true },
    include: { 
      dinas: true,
      _count: {
        select: {
          pendaftaran: {
            where: {
              status: "DITERIMA"
            }
          }
        }
      }
    },
    take: 6,
    orderBy: { createdAt: "desc" }
  });

  const dinasCount = await prisma.dinas.count();
  const lowonganCount = await prisma.lowongan.count({ where: { isOpen: true } });

  const faqs = await prisma.faq.findMany({
    where: { isActive: true },
    orderBy: { urutan: 'asc' }
  });

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground font-sans selection:bg-emerald-500/30 overflow-x-hidden">
      
      {/* Super Dynamic & Lively Background */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {/* Animated Glowing Orbs */}
        <div className="absolute top-[-15%] left-[-10%] w-[50%] h-[50%] bg-emerald-400/20 dark:bg-emerald-600/20 rounded-full blur-[120px] mix-blend-normal animate-pulse duration-[4000ms]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-cyan-400/20 dark:bg-cyan-700/20 rounded-full blur-[120px] mix-blend-normal animate-pulse duration-[5000ms] delay-700"></div>
        <div className="absolute top-[30%] left-[60%] w-[30%] h-[30%] bg-blue-400/15 dark:bg-blue-600/15 rounded-full blur-[100px] mix-blend-normal animate-pulse duration-[6000ms] delay-300"></div>
        <div className="absolute bottom-[30%] left-[10%] w-[30%] h-[30%] bg-teal-300/15 dark:bg-teal-700/15 rounded-full blur-[100px] mix-blend-normal animate-pulse duration-[4500ms]"></div>
        
        {/* Grid Pattern */}
        <div className="absolute inset-0 bg-[url('https://res.cloudinary.com/dcbynahmr/image/upload/v1727768406/grid_pattern_qxg9s4.svg')] opacity-[0.05] dark:opacity-[0.02] bg-repeat"></div>
      </div>

      {/* Header */}
      <header className="fixed top-0 w-full z-50 backdrop-blur-xl bg-background/80 border-b border-border/40 px-4 md:px-8 h-20 flex items-center justify-between">
        <Link className="flex items-center gap-3 font-bold tracking-tight text-foreground group" href="/">
          {config.appLogo ? (
            <div className="h-10 w-10 flex items-center justify-center shrink-0">
              <img src={config.appLogo} alt="Logo" className="max-h-full max-w-full object-contain drop-shadow-md group-hover:scale-110 transition-transform duration-300" />
            </div>
          ) : (
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-emerald-500/20 group-hover:scale-110 transition-transform duration-300">
              <Building2 className="h-6 w-6 text-white" />
            </div>
          )}
          <div className="flex flex-col">
            <span className="leading-none text-xl font-black tracking-tight bg-gradient-to-r from-emerald-600 to-cyan-500 dark:from-emerald-400 dark:to-cyan-400 bg-clip-text text-transparent">SIMAGANG</span>
            <span className="text-[10px] text-muted-foreground font-bold uppercase mt-0.5 tracking-widest">Kab. Bekasi</span>
          </div>
        </Link>

        <nav aria-label="Navigasi utama" className="flex items-center gap-2 md:gap-4">
          <Link href="/lowongan" className="text-sm font-semibold text-muted-foreground hover:text-emerald-500 transition-colors hidden md:block">
            Lowongan Magang
          </Link>
          <ThemeToggle />
          <Link href="/login" className="hidden sm:block">
            <Button variant="ghost" className="text-muted-foreground hover:text-foreground hover:bg-emerald-500/10 rounded-xl text-sm px-5 h-10 font-bold transition-colors">
              Masuk
            </Button>
          </Link>
          <Link href="/register">
            <Button className="bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-700 hover:to-cyan-700 text-white rounded-xl px-4 sm:px-5 h-9 sm:h-10 flex items-center gap-1.5 sm:gap-2 transition-all hover:scale-105 shadow-lg shadow-emerald-600/25 text-xs sm:text-sm font-bold border border-emerald-500/30">
              Daftar <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 hidden sm:block" />
            </Button>
          </Link>
        </nav>
      </header>

      <main className="flex-1 z-10">
        {/* Rame & Modern Hero Section */}
        <section className="relative pt-24 pb-20 md:pt-36 md:pb-28 px-4 overflow-hidden animate-in fade-in slide-in-from-bottom-12 duration-1000 fill-mode-both">
          
          {/* Floating UI Elements for "Rame" effect */}
          <div className="absolute top-[15%] left-[2%] xl:left-[10%] animate-[bounce_5s_infinite] hidden xl:flex items-center gap-3 bg-background/80 backdrop-blur-xl p-3.5 rounded-2xl shadow-2xl border border-border/50 z-0 hover:scale-110 transition-transform cursor-default">
            <div className="h-10 w-10 bg-gradient-to-tr from-emerald-400 to-cyan-400 rounded-xl flex items-center justify-center text-white shadow-inner">
               <Building2 className="h-5 w-5" />
            </div>
            <div className="text-left pr-2">
               <p className="text-sm font-black text-foreground">Pemkab Bekasi</p>
               <p className="text-[11px] text-muted-foreground font-medium">Instansi Terintegrasi</p>
            </div>
          </div>

          <div className="absolute bottom-[20%] right-[2%] xl:right-[10%] animate-[bounce_6s_infinite_reverse] hidden xl:flex items-center gap-3 bg-background/80 backdrop-blur-xl p-3.5 rounded-2xl shadow-2xl border border-border/50 z-0 hover:scale-110 transition-transform cursor-default">
            <div className="flex -space-x-3">
               {[1,2,3,4].map(i => (
                 <div key={i} className={`h-10 w-10 rounded-full border-2 border-background flex items-center justify-center text-white text-[12px] font-bold shadow-sm ${i%2===0 ? 'bg-emerald-500' : 'bg-cyan-500'}`}>
                   <Users className="h-4 w-4" />
                 </div>
               ))}
            </div>
            <div className="text-left pl-1 pr-2">
               <p className="text-sm font-black text-foreground">Ribuan Siswa</p>
               <p className="text-[11px] text-emerald-500 font-bold">Telah Magang</p>
            </div>
          </div>

          {/* Sparkles and Icons floating */}
          <Star className="absolute top-[30%] right-[20%] xl:right-[25%] h-6 w-6 text-amber-400 animate-pulse hidden xl:block" />
          <div className="absolute bottom-[40%] left-[20%] xl:left-[25%] h-3 w-3 bg-emerald-400 rounded-full animate-ping hidden xl:block"></div>
          <Zap className="absolute top-[20%] left-[35%] xl:left-[40%] h-8 w-8 text-cyan-400/50 animate-bounce hidden xl:block" />

          <div className="container mx-auto max-w-4xl text-center flex flex-col items-center relative z-10 px-4">
            
            <Link href="/lowongan" className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 backdrop-blur-md mb-8 text-xs md:text-sm font-bold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/20 transition-all cursor-pointer shadow-[0_0_15px_rgba(16,185,129,0.15)] group">
              <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-ping"></span>
              <Sparkles className="h-4 w-4 text-amber-500" />
              <span>Portal Resmi Pendaftaran Magang 2026</span>
              <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>

            <h1 className="text-4xl md:text-5xl lg:text-[4rem] font-black tracking-tighter text-foreground leading-[1.1] drop-shadow-sm">
              Mulai Karir di <br className="hidden md:block" />
              <span className="relative inline-block mt-2 md:mt-0">
                <span className="absolute -inset-2 bg-gradient-to-r from-emerald-500 to-cyan-500 opacity-20 blur-2xl rounded-full"></span>
                <span className="relative text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 via-teal-500 to-cyan-500 dark:from-emerald-400 dark:via-teal-300 dark:to-cyan-300">
                  Instansi Pemerintahan
                </span>
              </span>
            </h1>

            <p className="mt-8 text-base md:text-lg lg:text-xl text-muted-foreground max-w-2xl mx-auto font-medium leading-relaxed">
              Temukan dan lamar posisi magang idamanmu di berbagai dinas dan instansi Kabupaten Bekasi. Cepat, transparan, dan 100% gratis.
            </p>

            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto">
              <Link href="/lowongan" className="w-full sm:w-auto">
                <Button size="lg" className="w-full sm:w-auto bg-gradient-to-r from-emerald-600 to-cyan-700 hover:from-emerald-500 hover:to-cyan-600 text-white font-bold h-14 px-8 rounded-xl shadow-[0_10px_40px_rgba(16,185,129,0.3)] transition-all hover:scale-105 hover:-translate-y-1 group text-base border border-emerald-400/50">
                  <Search className="h-5 w-5 mr-2 group-hover:animate-bounce" /> Eksplorasi Lowongan
                </Button>
              </Link>
              <Link href="/login" className="w-full sm:w-auto">
                <Button size="lg" variant="outline" className="w-full sm:w-auto border-2 border-emerald-500/20 bg-emerald-500/5 hover:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-bold h-14 px-8 rounded-xl backdrop-blur-xl transition-all hover:scale-105 text-base group">
                  Masuk Portal <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Dynamic Cards Stats Section */}
        <section className="px-4 pb-20 relative z-20">
           <div className="container mx-auto max-w-5xl">
             <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                <div className="bg-background/80 backdrop-blur-xl border border-border/60 p-6 md:p-8 rounded-3xl shadow-xl hover:-translate-y-2 transition-transform duration-300 flex flex-col items-center text-center group animate-in fade-in zoom-in duration-700 delay-150 fill-mode-both">
                  <div className="h-14 w-14 rounded-2xl bg-blue-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <Building2 className="h-7 w-7 text-blue-500" />
                  </div>
                  <div className="text-4xl md:text-5xl font-black text-foreground">{dinasCount || 25}+</div>
                  <div className="text-sm font-bold text-muted-foreground mt-1">Instansi Aktif</div>
                </div>
                
                <div className="bg-background/80 backdrop-blur-xl border border-border/60 p-6 md:p-8 rounded-3xl shadow-xl hover:-translate-y-2 transition-transform duration-300 flex flex-col items-center text-center group animate-in fade-in zoom-in duration-700 delay-300 fill-mode-both">
                  <div className="h-14 w-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <Briefcase className="h-7 w-7 text-emerald-500" />
                  </div>
                  <div className="text-4xl md:text-5xl font-black text-emerald-600 dark:text-emerald-400">{lowonganCount || 10}+</div>
                  <div className="text-sm font-bold text-muted-foreground mt-1">Lowongan Terbuka</div>
                </div>

                <div className="bg-background/80 backdrop-blur-xl border border-border/60 p-6 md:p-8 rounded-3xl shadow-xl hover:-translate-y-2 transition-transform duration-300 flex flex-col items-center text-center group animate-in fade-in zoom-in duration-700 delay-500 fill-mode-both">
                  <div className="h-14 w-14 rounded-2xl bg-amber-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <Activity className="h-7 w-7 text-amber-500" />
                  </div>
                  <div className="text-4xl md:text-5xl font-black text-foreground">100%</div>
                  <div className="text-sm font-bold text-muted-foreground mt-1">Sistem Transparan</div>
                </div>

                <div className="bg-background/80 backdrop-blur-xl border border-border/60 p-6 md:p-8 rounded-3xl shadow-xl hover:-translate-y-2 transition-transform duration-300 flex flex-col items-center text-center group animate-in fade-in zoom-in duration-700 delay-700 fill-mode-both">
                  <div className="h-14 w-14 rounded-2xl bg-cyan-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <GraduationCap className="h-7 w-7 text-cyan-500" />
                  </div>
                  <div className="text-4xl md:text-5xl font-black text-foreground">Resmi</div>
                  <div className="text-sm font-bold text-muted-foreground mt-1">Sertifikat Pemkab</div>
                </div>
             </div>
           </div>
        </section>

        {/* Features / Why Us */}
        <section className="py-24 bg-gradient-to-b from-transparent to-emerald-500/5 px-4">
          <div className="container mx-auto max-w-6xl">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-black tracking-tight mb-6">Mengapa SIMAGANG?</h2>
              <p className="text-muted-foreground text-xl max-w-2xl mx-auto font-medium">Platform magang terintegrasi pertama di Kabupaten Bekasi dengan fitur super lengkap untuk mahasiswa dan siswa.</p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-6">
              <div className="bg-background/60 backdrop-blur-lg border border-border/60 p-6 md:p-8 rounded-3xl shadow-md hover:shadow-emerald-500/10 transition-all hover:-translate-y-2 relative overflow-hidden group animate-in fade-in slide-in-from-left-8 duration-700 delay-200 fill-mode-both">
                <div className="absolute -right-8 -top-8 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl group-hover:bg-emerald-500/20 transition-colors"></div>
                <div className="h-12 w-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center mb-6 border border-emerald-500/20">
                  <ShieldCheck className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
                </div>
                <h3 className="text-xl font-bold mb-3">Akses Resmi & Langsung</h3>
                <p className="text-muted-foreground leading-relaxed text-sm font-medium">Terhubung secara real-time dengan berbagai instansi di Pemerintah Kabupaten Bekasi. Lamaran Anda masuk langsung ke meja HRD Dinas terkait.</p>
              </div>
              <div className="bg-background/60 backdrop-blur-lg border border-border/60 p-6 md:p-8 rounded-3xl shadow-md hover:shadow-blue-500/10 transition-all hover:-translate-y-2 relative overflow-hidden group animate-in fade-in slide-in-from-bottom-8 duration-700 delay-400 fill-mode-both">
                <div className="absolute -right-8 -top-8 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl group-hover:bg-blue-500/20 transition-colors"></div>
                <div className="h-12 w-12 rounded-2xl bg-blue-500/10 flex items-center justify-center mb-6 border border-blue-500/20">
                  <BookOpen className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="text-xl font-bold mb-3">Pengalaman Kerja Nyata</h3>
                <p className="text-muted-foreground leading-relaxed text-sm font-medium">Terlibat dalam proyek berdampak. Rasakan ritme kerja profesional dan bangun portfolio Anda sejak dini di lingkungan pemerintahan.</p>
              </div>
              <div className="bg-background/60 backdrop-blur-lg border border-border/60 p-6 md:p-8 rounded-3xl shadow-md hover:shadow-amber-500/10 transition-all hover:-translate-y-2 relative overflow-hidden group animate-in fade-in slide-in-from-right-8 duration-700 delay-200 fill-mode-both">
                <div className="absolute -right-8 -top-8 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl group-hover:bg-amber-500/20 transition-colors"></div>
                <div className="h-12 w-12 rounded-2xl bg-amber-500/10 flex items-center justify-center mb-6 border border-amber-500/20">
                  <Clock className="h-6 w-6 text-amber-600 dark:text-amber-400" />
                </div>
                <h3 className="text-xl font-bold mb-3">Pemantauan Transparan</h3>
                <p className="text-muted-foreground leading-relaxed text-sm font-medium">Lacak status pendaftaran, persetujuan kampus, hingga sertifikat kelulusan dalam satu dashboard super cerdas.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Live Vacancies Section */}
        <section className="py-24 px-4 border-t border-border/40 bg-accent/20">
          <div className="container mx-auto max-w-6xl">
            <div className="flex flex-col items-center text-center w-full mb-12 gap-6">
              <div className="max-w-3xl flex flex-col items-center">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 mb-4 shadow-sm">
                  <Zap className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-xs font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400">Data Realtime Aktif</span>
                </div>
                <h2 className="text-3xl md:text-4xl lg:text-5xl font-black tracking-tight text-foreground">Peluang Magang Terbaru</h2>
                <p className="text-muted-foreground mt-3 mb-6 text-base md:text-lg font-medium max-w-2xl mx-auto">
                  Jangan lewatkan kesempatan! Kuota lowongan ini diperbarui secara real-time.
                </p>
                <Link href="/lowongan" className="shrink-0">
                  <Button className="h-12 px-6 rounded-xl gap-2 text-base font-bold bg-white text-black hover:bg-zinc-200 dark:bg-zinc-800 dark:text-white dark:hover:bg-zinc-700 shadow-md transition-all hover:scale-105">
                    Jelajahi Semua <ArrowUpRight className="h-5 w-5" />
                  </Button>
                </Link>
              </div>
            </div>

            {lowonganPreview.length === 0 ? (
              <div className="p-16 text-center bg-card/60 backdrop-blur-md border border-border/50 rounded-3xl shadow-sm">
                <div className="h-16 w-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                  <Search className="h-8 w-8 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground font-bold text-xl">Belum ada lowongan magang yang ditambahkan saat ini.</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                {lowonganPreview.map((item) => (
                  <LandingVacancyCard key={item.id} item={item} />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* FAQ Section */}
        <section className="py-24 px-4 border-t border-border/40 relative overflow-hidden">
           {/* Decorative bg */}
           <div className="absolute -right-40 top-0 w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-[100px]"></div>
           <div className="container mx-auto max-w-6xl relative z-10">
              <div className="text-center mb-16">
                 <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-blue-500/10 border border-blue-500/20 mb-4">
                    <Globe className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    <span className="text-xs font-black uppercase tracking-wider text-blue-700 dark:text-blue-400">Pusat Bantuan</span>
                 </div>
                 <h2 className="text-4xl md:text-5xl font-black tracking-tight">Pertanyaan Umum (FAQ)</h2>
                 <p className="text-muted-foreground mt-4 text-lg font-medium">Punya pertanyaan? Kami punya jawabannya.</p>
              </div>

              <div className="grid md:grid-cols-2 gap-4 md:gap-6 items-start">
                 {faqs.map((faq, i) => (
                    <details key={faq.id} className="group bg-card/50 backdrop-blur-sm border-2 border-border/50 hover:border-emerald-500/30 rounded-2xl overflow-hidden [&_summary::-webkit-details-marker]:hidden transition-colors">
                       <summary className="flex items-center justify-between p-5 md:p-6 cursor-pointer font-bold text-base md:text-lg select-none">
                          <span className="pr-4">{faq.pertanyaan}</span>
                          <div className="h-8 w-8 rounded-full bg-emerald-500/10 flex items-center justify-center group-open:bg-emerald-500 group-open:text-white transition-all shrink-0">
                            <ChevronDown className="h-5 w-5 transition-transform duration-300 group-open:rotate-180" />
                          </div>
                       </summary>
                       <div className="px-5 md:px-6 pb-5 md:pb-6 text-muted-foreground text-sm md:text-base leading-relaxed border-t border-border/30 pt-4 font-medium whitespace-pre-wrap">
                          {faq.jawaban}
                       </div>
                    </details>
                 ))}
              </div>
           </div>
        </section>
      </main>

      {/* Rame & Rich Footer */}
      <footer className="bg-zinc-950 text-zinc-300 pt-20 pb-10 px-4 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 via-cyan-500 to-blue-500"></div>
        <div className="container mx-auto max-w-6xl relative z-10">
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-16">
              <div className="lg:col-span-2">
                <div className="flex items-center gap-3 font-black text-2xl text-white mb-6">
                  <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-cyan-500 flex items-center justify-center shadow-lg">
                    <Building2 className="h-6 w-6 text-white" />
                  </div>
                  SIMAGANG
                </div>
                <p className="text-zinc-400 max-w-md font-medium leading-relaxed mb-6">
                  Portal Resmi Pendaftaran Magang Mahasiswa dan Siswa pada Instansi Pemerintah Kabupaten Bekasi. Wadah terbaik memulai karir profesional Anda.
                </p>
                <div className="flex gap-3">
                  <div className="h-10 w-10 rounded-full bg-zinc-800 flex items-center justify-center hover:bg-emerald-500 hover:text-white transition-colors cursor-pointer"><Star className="h-4 w-4" /></div>
                  <div className="h-10 w-10 rounded-full bg-zinc-800 flex items-center justify-center hover:bg-emerald-500 hover:text-white transition-colors cursor-pointer"><Globe className="h-4 w-4" /></div>
                </div>
              </div>
              
              <div>
                 <h3 className="text-white font-bold text-lg mb-6">Navigasi Utama</h3>
                 <div className="flex flex-col gap-3 font-medium text-sm">
                   <Link href="/" className="hover:text-emerald-400 transition-colors flex items-center gap-2"><ChevronRight className="h-4 w-4 text-emerald-500" /> Beranda</Link>
                   <Link href="/lowongan" className="hover:text-emerald-400 transition-colors flex items-center gap-2"><ChevronRight className="h-4 w-4 text-emerald-500" /> Lowongan Magang</Link>
                   <Link href="/login" className="hover:text-emerald-400 transition-colors flex items-center gap-2"><ChevronRight className="h-4 w-4 text-emerald-500" /> Masuk Portal</Link>
                   <Link href="/register" className="hover:text-emerald-400 transition-colors flex items-center gap-2"><ChevronRight className="h-4 w-4 text-emerald-500" /> Daftar Akun</Link>
                 </div>
              </div>

              <div>
                 <h3 className="text-white font-bold text-lg mb-6">Pusat Bantuan</h3>
                 <div className="flex flex-col gap-4 font-medium text-sm">
                   <div className="flex items-start gap-3">
                     <MapPin className="h-5 w-5 text-emerald-500 mt-0.5 shrink-0" />
                     <span>Komplek Perkantoran Pemda Kabupaten Bekasi, Cikarang Pusat</span>
                   </div>
                   <div className="flex items-center gap-3">
                     <Building2 className="h-5 w-5 text-emerald-500 shrink-0" />
                     <span>Diskominfosantik Kab. Bekasi</span>
                   </div>
                   {config?.contactEmail && (
                     <a href={`mailto:${config.contactEmail}`} className="flex items-center gap-3 text-zinc-300 hover:text-emerald-400 transition-colors">
                       <Mail className="h-5 w-5 text-emerald-500 shrink-0" />
                       <span>{config.contactEmail}</span>
                     </a>
                   )}
                   {config?.contactPhone && (
                     <a 
                       href={`https://wa.me/${config.contactPhone.replace(/[^0-9]/g, '')}`} 
                       target="_blank" 
                       rel="noreferrer" 
                       className="flex items-center gap-3 text-zinc-300 hover:text-emerald-400 transition-colors"
                     >
                       <Phone className="h-5 w-5 text-emerald-500 shrink-0" />
                       <span>{config.contactPhone} (WhatsApp Support)</span>
                     </a>
                   )}
                 </div>
              </div>
           </div>
           
           <div className="border-t border-zinc-800 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left text-sm font-medium text-zinc-400">
             <p>© 2026 Pemerintah Kabupaten Bekasi. Hak Cipta Dilindungi.</p>
             <p className="flex items-center justify-center md:justify-start gap-1.5">Dibuat dengan <Star className="h-4 w-4 text-amber-500 fill-amber-500 animate-pulse" /> untuk Kemajuan Bekasi</p>
           </div>
        </div>
      </footer>
      <ScrollToTop />
    </div>
  );
}
