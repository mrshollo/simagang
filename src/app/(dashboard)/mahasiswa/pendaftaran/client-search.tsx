"use client";

import { Search, XCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useState, useEffect, useTransition } from "react";

export function ClientSearch({ initialQuery }: { initialQuery: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const [query, setQuery] = useState(initialQuery);
  const [isPending, startTransition] = useTransition();

  // Efek khusus untuk langsung menyapu bersih URL param (Triks Anti-Pentest Visual)
  useEffect(() => {
    if (searchParams.has("q") || searchParams.has("page")) {
      window.history.replaceState(null, '', pathname);
    }
  }, [searchParams, pathname]);

  // Debounce the search input
  useEffect(() => {
    if (query === initialQuery && !isPending) return;

    const timer = setTimeout(() => {
      startTransition(() => {
        const params = new URLSearchParams(searchParams.toString());
        if (query) {
          params.set("q", query);
        } else {
          params.delete("q");
        }
        params.delete("page"); // Reset ke halaman 1 setiap pencarian
        
        // Pindah ke pathname dinamis saat ini (bisa di lowongan, bisa di pendaftaran)
        router.push(`${pathname}?${params.toString()}`);
      });
    }, 400); // 400ms debounce

    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div className="flex items-center w-full max-w-sm h-10 bg-card rounded-xl border border-border/60 focus-within:border-emerald-500/50 focus-within:ring-2 focus-within:ring-emerald-500/20 overflow-hidden px-1">
      <div className="flex items-center justify-center w-10 shrink-0 text-muted-foreground">
        {isPending ? (
          <Loader2 className="h-4 w-4 text-emerald-500 animate-spin" />
        ) : (
          <Search className="h-4 w-4" />
        )}
      </div>
      
      <input 
        value={query} 
        onChange={(e) => setQuery(e.target.value)}
        aria-label="Cari posisi, dinas, atau ID pendaftaran"
        placeholder="Cari posisi, dinas, atau ID..." 
        maxLength={50}
        className="flex-1 w-full h-full p-0 m-0 bg-transparent border-none outline-none text-sm text-foreground placeholder:text-muted-foreground min-w-0"
      />
      
      {query ? (
        <div className="flex items-center justify-center w-10 shrink-0">
          <Button 
            type="button"
            variant="ghost" 
            size="icon" 
            className="h-7 w-7 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted"
            onClick={() => setQuery("")}
            aria-label="Reset pencarian"
            title="Reset"
          >
            <XCircle className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      ) : (
        <div className="w-10 shrink-0" />
      )}
    </div>
  );
}
