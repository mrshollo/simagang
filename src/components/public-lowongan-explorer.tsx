"use client";

import { useState, useMemo } from "react";
import { 
  Search, 
  Building2, 
  Briefcase, 
  Users, 
  ArrowRight, 
  Sparkles, 
  Filter, 
  CheckCircle2, 
  X, 
  SlidersHorizontal, 
  ArrowUpDown, 
  RotateCcw,
  Layers
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { LandingVacancyCard } from "@/components/landing-vacancy-card";

export type LowonganItem = {
  id: string;
  posisi: string;
  kuota: number;
  deskripsi: string;
  isOpen: boolean;
  createdAt: Date;
  dinas: {
    id?: string;
    namaDinas: string;
    logo?: string | null;
    kodeInstansi?: string | null;
  };
  _count?: {
    pendaftaran: number;
  };
};

type StatusFilter = "ALL" | "AVAILABLE" | "FULL";
type SortOption = "NEWEST" | "QUOTA_DESC" | "SLOTS_LEFT" | "NAME_ASC";

export default function PublicLowonganExplorer({ items }: { items: LowonganItem[] }) {
  const [search, setSearch] = useState("");
  const [selectedDinas, setSelectedDinas] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [sortBy, setSortBy] = useState<SortOption>("NEWEST");

  // Calculate dinas list and count per dinas
  const dinasStats = useMemo(() => {
    const counts: Record<string, number> = {};
    items.forEach((item) => {
      const name = item.dinas.namaDinas;
      counts[name] = (counts[name] || 0) + 1;
    });
    return counts;
  }, [items]);

  const dinasNames = Object.keys(dinasStats).sort();

  // Filter items
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const acceptedCount = item._count?.pendaftaran || 0;
      const slotsLeft = Math.max(0, item.kuota - acceptedCount);
      const isFull = slotsLeft === 0;

      // Search match
      const query = search.toLowerCase().trim();
      const matchesSearch =
        !query ||
        item.posisi.toLowerCase().includes(query) ||
        item.dinas.namaDinas.toLowerCase().includes(query) ||
        (item.dinas.kodeInstansi && item.dinas.kodeInstansi.toLowerCase().includes(query)) ||
        item.deskripsi.toLowerCase().includes(query);

      // Dinas match
      const matchesDinas = selectedDinas === "ALL" || item.dinas.namaDinas === selectedDinas;

      // Status match
      let matchesStatus = true;
      if (statusFilter === "AVAILABLE") matchesStatus = !isFull;
      if (statusFilter === "FULL") matchesStatus = isFull;

      return matchesSearch && matchesDinas && matchesStatus;
    });
  }, [items, search, selectedDinas, statusFilter]);

  // Sort items
  const sortedItems = useMemo(() => {
    return [...filteredItems].sort((a, b) => {
      const aAccepted = a._count?.pendaftaran || 0;
      const bAccepted = b._count?.pendaftaran || 0;
      const aSlots = Math.max(0, a.kuota - aAccepted);
      const bSlots = Math.max(0, b.kuota - bAccepted);

      if (sortBy === "NEWEST") {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      if (sortBy === "QUOTA_DESC") {
        return b.kuota - a.kuota;
      }
      if (sortBy === "SLOTS_LEFT") {
        return bSlots - aSlots;
      }
      if (sortBy === "NAME_ASC") {
        return a.posisi.localeCompare(b.posisi);
      }
      return 0;
    });
  }, [filteredItems, sortBy]);

  const isFilterActive = search !== "" || selectedDinas !== "ALL" || statusFilter !== "ALL" || sortBy !== "NEWEST";

  const handleResetFilters = () => {
    setSearch("");
    setSelectedDinas("ALL");
    setStatusFilter("ALL");
    setSortBy("NEWEST");
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Modern Glassmorphic Search & Filter Console - Streamlined & Compact */}
      <div className="bg-card/85 backdrop-blur-2xl border border-border/70 p-3.5 sm:p-5 md:p-6 rounded-2xl sm:rounded-3xl shadow-lg shadow-emerald-500/5 space-y-3 sm:space-y-4">
        {/* Top Control Bar: Search Input + Sort Dropdown */}
        <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 items-stretch sm:items-center justify-between">
          {/* Search Field */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 sm:left-4 top-1/2 -translate-y-1/2 h-4 w-4 sm:h-4.5 sm:w-4.5 text-emerald-500 pointer-events-none" />
            <Input
              type="text"
              placeholder="Cari posisi magang, dinas, atau kata kunci..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 sm:pl-11 pr-9 bg-background/80 border-border/80 text-foreground placeholder:text-muted-foreground focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 rounded-xl sm:rounded-2xl h-10 sm:h-11 text-xs sm:text-sm transition-all"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 rounded-full bg-muted/80 hover:bg-muted text-muted-foreground hover:text-foreground flex items-center justify-center transition-colors"
                title="Hapus pencarian"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>

          {/* Quick Sort Selector */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="relative w-full sm:w-auto">
              <select
                aria-label="Urutkan Lowongan"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="w-full sm:w-auto appearance-none bg-background/80 border border-border/80 text-foreground text-xs font-semibold rounded-xl sm:rounded-2xl h-10 sm:h-11 pl-3.5 pr-8 hover:border-emerald-500/50 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 cursor-pointer transition-all"
              >
                <option value="NEWEST">⏱️ Terbaru Diposting</option>
                <option value="QUOTA_DESC">📈 Kuota Terbanyak</option>
                <option value="SLOTS_LEFT">👥 Sisa Kuota Terbanyak</option>
                <option value="NAME_ASC">🔤 Nama Posisi (A-Z)</option>
              </select>
              <ArrowUpDown className="absolute right-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Status Tabs Filter */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-border/40">
          <span className="text-[11px] font-bold text-muted-foreground flex items-center gap-1 mr-1 shrink-0">
            <Layers className="h-3 w-3 text-emerald-500" /> Status:
          </span>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setStatusFilter("ALL")}
              className={`px-2.5 py-1 rounded-lg sm:rounded-xl text-[11px] font-bold transition-all ${
                statusFilter === "ALL"
                  ? "bg-foreground text-background shadow-sm"
                  : "bg-muted/50 text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              Semua ({items.length})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter("AVAILABLE")}
              className={`px-2.5 py-1 rounded-lg sm:rounded-xl text-[11px] font-bold transition-all flex items-center gap-1.5 ${
                statusFilter === "AVAILABLE"
                  ? "bg-emerald-500 text-white shadow-sm shadow-emerald-500/20"
                  : "bg-muted/50 text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
              Masih Tersedia
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter("FULL")}
              className={`px-2.5 py-1 rounded-lg sm:rounded-xl text-[11px] font-bold transition-all flex items-center gap-1.5 ${
                statusFilter === "FULL"
                  ? "bg-red-500 text-white shadow-sm shadow-red-500/20"
                  : "bg-muted/50 text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-red-400"></span>
              Kuota Penuh
            </button>
          </div>
        </div>

        {/* Dinas Filter Chips (Horizontal Scrollable) */}
        <div className="space-y-1.5 pt-0.5">
          <div className="flex items-center justify-between text-[11px] font-bold text-muted-foreground">
            <span className="flex items-center gap-1">
              <Building2 className="h-3 w-3 text-emerald-500" /> Filter Instansi / Dinas:
            </span>
            {selectedDinas !== "ALL" && (
              <button
                type="button"
                onClick={() => setSelectedDinas("ALL")}
                className="text-emerald-500 hover:underline text-[11px]"
              >
                Reset Dinas
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 pt-0.5 no-scrollbar text-xs">
            <button
              type="button"
              onClick={() => setSelectedDinas("ALL")}
              className={`px-3 py-1.5 rounded-xl border transition-all shrink-0 font-bold flex items-center gap-1 text-[11px] ${
                selectedDinas === "ALL"
                  ? "bg-gradient-to-r from-emerald-500 to-teal-600 text-white border-emerald-400/50 shadow-sm shadow-emerald-500/20"
                  : "bg-background/90 text-muted-foreground border-border/80 hover:text-foreground hover:border-emerald-500/40"
              }`}
            >
              <span>Semua Instansi</span>
              <span className={`text-[9px] px-1.5 py-0.2 rounded-full ${
                selectedDinas === "ALL" ? "bg-white/20 text-white" : "bg-muted text-muted-foreground"
              }`}>
                {items.length}
              </span>
            </button>

            {dinasNames.map((dinasName) => {
              const count = dinasStats[dinasName] || 0;
              const isSelected = selectedDinas === dinasName;
              return (
                <button
                  key={dinasName}
                  type="button"
                  onClick={() => setSelectedDinas(dinasName)}
                  className={`px-3 py-1.5 rounded-xl border transition-all shrink-0 font-bold flex items-center gap-1 text-[11px] ${
                    isSelected
                      ? "bg-gradient-to-r from-emerald-500 to-teal-600 text-white border-emerald-400/50 shadow-sm shadow-emerald-500/20"
                      : "bg-background/90 text-muted-foreground border-border/80 hover:text-foreground hover:border-emerald-500/40"
                  }`}
                >
                  <span className="truncate max-w-[200px]">{dinasName}</span>
                  <span className={`text-[9px] px-1.5 py-0.2 rounded-full ${
                    isSelected ? "bg-white/20 text-white" : "bg-muted text-muted-foreground"
                  }`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Results Summary Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="text-xs text-muted-foreground font-medium">
          Menampilkan <span className="font-extrabold text-foreground">{sortedItems.length}</span> dari <span className="font-extrabold text-foreground">{items.length}</span> lowongan
          {search && (
            <span> untuk kata kunci <span className="text-emerald-500 font-bold">&ldquo;{search}&rdquo;</span></span>
          )}
        </div>

        {isFilterActive && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleResetFilters}
            className="h-8 px-3 rounded-xl text-xs font-bold text-muted-foreground hover:text-foreground hover:bg-muted gap-1.5"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Semua Filter
          </Button>
        )}
      </div>

      {/* Vacancies Grid */}
      <h2 className="sr-only">Daftar Lowongan Magang</h2>
      {sortedItems.length === 0 ? (
        <div className="text-center py-20 px-6 bg-card/60 backdrop-blur-xl border border-border/70 rounded-3xl shadow-sm space-y-4">
          <div className="h-16 w-16 bg-muted/80 rounded-2xl flex items-center justify-center mx-auto text-muted-foreground border border-border/60">
            <Briefcase className="h-8 w-8 text-muted-foreground/80" />
          </div>
          <div className="space-y-1">
            <h3 className="text-xl font-black text-foreground">Tidak ada lowongan yang cocok</h3>
            <p className="text-muted-foreground text-sm max-w-md mx-auto">
              Tidak ditemukan lowongan dengan kriteria atau kata kunci tersebut. Coba gunakan kata kunci lain atau bersihkan filter.
            </p>
          </div>
          <Button
            onClick={handleResetFilters}
            className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl text-xs px-5 h-9 shadow-md shadow-emerald-500/20"
          >
            Bersihkan Filter
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedItems.map((item) => (
            <LandingVacancyCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}

