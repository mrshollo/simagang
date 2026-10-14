"use client";

import { AlertCircle, X } from "lucide-react";
import { useState } from "react";

export default function GlobalBanner({ text }: { text: string }) {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  return (
    <div className="bg-amber-500 text-white px-4 py-2.5 flex items-center justify-between z-[100] relative shadow-md">
      <div className="flex items-center gap-3 w-full justify-center text-sm font-semibold max-w-screen-xl mx-auto">
        <AlertCircle className="w-5 h-5 shrink-0" />
        <p className="text-center leading-snug">{text}</p>
      </div>
      <button 
        onClick={() => setIsVisible(false)} 
        className="shrink-0 p-1.5 hover:bg-white/20 rounded-lg transition-colors ml-2"
        aria-label="Tutup pengumuman"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
