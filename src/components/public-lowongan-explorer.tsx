"use client";

import { useState } from "react";
import { Search, Building2, Briefcase, Users, ArrowRight, Sparkles, Filter, CheckCircle2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { LandingVacancyCard } from "@/components/landing-vacancy-card";

type LowonganItem = {
  id: string;
  posisi: string;
  kuota: number;
  deskripsi: string;
  isOpen: boolean;
  createdAt: Date;
  dinas: {
    namaDinas: string;
  };
  _count: {
    pendaftaran: number;
  };
};

export default function PublicLowonganExplorer({ items }: { items: LowonganItem[] }) {
  const [search, setSearch] = useState("");
  const [selectedDinas, setSelectedDinas] = useState("ALL");

  // Get unique dinas names
  const dinasNames = Array.from(new Set(items.map((i) => i.dinas.namaDinas)));

  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.posisi.toLowerCase().includes(search.toLowerCase()) ||
      item.dinas.namaDinas.toLowerCase().includes(search.toLowerCase()) ||
      item.deskripsi.toLowerCase().includes(search.toLowerCase());

    const matchesDinas = selectedDinas === "ALL" || item.dinas.namaDinas === selectedDinas;

    return matchesSearch && matchesDinas;
  });

  return (
    <div className="space-y-8">
      {/* Search & Filter Bar */}
      <div className="bg-card/90 border border-border p-4 md:p-6 rounded-3xl backdrop-blur-xl shadow-lg space-y-4">
        <div className="relative">
          <Search className="absolute left-4 top-3.5 h-5 w-5 text-emerald-500" />
          <Input
            placeholder="Cari posisi magang (misal: Developer, Data Analyst, Admin)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-12 bg-background border-border text-foreground placeholder:text-muted-foreground focus:border-emerald-500 rounded-2xl h-12 text-sm md:text-base"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-1 no-scrollbar text-xs">
          <span className="text-muted-foreground font-medium flex items-center gap-1 shrink-0 mr-1">
            <Filter className="h-3.5 w-3.5 text-muted-foreground" /> Filter Dinas:
          </span>
          <button
            type="button"
            onClick={() => setSelectedDinas("ALL")}
            className={`px-3.5 py-1.5 rounded-full border transition-all shrink-0 font-medium ${
              selectedDinas === "ALL"
                ? "bg-emerald-500 text-white border-emerald-400 shadow-md shadow-emerald-500/20"
                : "bg-background text-muted-foreground border-border hover:text-foreground"
            }`}
          >
            Semua Instansi ({items.length})
          </button>
          {dinasNames.map((dinasName) => (
            <button
              key={dinasName}
              type="button"
              onClick={() => setSelectedDinas(dinasName)}
              className={`px-3.5 py-1.5 rounded-full border transition-all shrink-0 font-medium ${
                selectedDinas === dinasName
                  ? "bg-emerald-500 text-white border-emerald-400 shadow-md shadow-emerald-500/20"
                  : "bg-background text-muted-foreground border-border hover:text-foreground"
              }`}
            >
              {dinasName}
            </button>
          ))}
        </div>
      </div>

      {/* Grid Lowongan */}
      {filteredItems.length === 0 ? (
        <div className="text-center py-16 px-4 bg-card/40 border border-border rounded-3xl">
          <Briefcase className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
          <h3 className="text-lg font-bold text-foreground">Tidak ada lowongan ditemukan</h3>
          <p className="text-muted-foreground text-sm mt-1">Coba gunakan kata kunci pencarian lain atau ubah filter dinas.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => (
            <LandingVacancyCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
