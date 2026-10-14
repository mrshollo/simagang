"use client";

import { Printer } from "lucide-react";

interface PrintButtonProps {
  targetId?: string;
  filename?: string;
}

export default function PrintButton({ targetId, filename }: PrintButtonProps) {
  const handleDownload = () => {
    window.print();
  };

  return (
    <div className="print:hidden">
      <button
        onClick={handleDownload}
        className="fixed bottom-8 right-8 bg-indigo-600 hover:bg-indigo-700 text-white p-4 rounded-full shadow-lg flex items-center justify-center transition-all hover:scale-110 z-50 group"
        title="Print Dokumen"
      >
        <Printer className="w-6 h-6" />
        <span className="max-w-0 overflow-hidden whitespace-nowrap transition-all duration-300 group-hover:max-w-xs group-hover:ml-2 font-sans font-semibold">
          Print Dokumen
        </span>
      </button>
    </div>
  );
}
