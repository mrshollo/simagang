"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Download, FileText, Upload, Loader2, MoreHorizontal } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import * as XLSX from "xlsx";
import { exportToExcel, exportToPDF } from "@/lib/exportUtils";
import { importBatchLowongan } from "@/app/actions/lowongan";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
const MySwal = withReactContent(Swal);

export function LowonganExportImport({ 
  lowonganList, 
  dinasList 
}: { 
  lowonganList: any[],
  dinasList: { id: string, namaDinas: string }[]
}) {
  const [isImporting, setIsImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExportExcel = () => {
    const data = lowonganList.map(l => ({
      "Instansi / Dinas": l.dinas.namaDinas,
      "Posisi / Pekerjaan": l.posisi,
      "Kuota": l.kuota,
      "Pendaftar": l._count.pendaftaran,
      "Status": l.isOpen ? "Buka" : "Tutup",
      "Deskripsi": l.deskripsi || "-"
    }));
    exportToExcel(data, "Data_Lowongan_Magang");
  };

  const handleExportPDF = () => {
    const headers = ["No", "Instansi", "Posisi", "Kuota", "Pendaftar", "Status"];
    const rows = lowonganList.map((l, index) => [
      index + 1,
      l.dinas.namaDinas,
      l.posisi,
      l.kuota,
      l._count.pendaftaran,
      l.isOpen ? "Buka" : "Tutup"
    ]);
    exportToPDF(headers, rows, "Data Lowongan Magang", "Data_Lowongan_Magang");
  };

  const handleDownloadTemplate = () => {
    const templateData = [
      {
        "Nama Instansi": "Contoh: Badan Perencanaan Pembangunan Daerah",
        "Posisi": "Contoh: Data Analyst",
        "Kuota": 3,
        "Deskripsi": "Contoh: Mengolah data statistik daerah..."
      }
    ];
    exportToExcel(templateData, "Template_Import_Lowongan");
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data, { type: "array" });
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(worksheet) as any[];

      const formattedData = jsonData.map(row => {
        // Resolve dinasId based on "Nama Instansi" column, or expect a "Dinas ID" column directly
        const namaDinasInput = row["Nama Instansi"] || row["Instansi"] || row["Dinas"];
        let resolvedDinasId = row["Dinas ID"] || row["dinasId"];
        
        if (!resolvedDinasId && namaDinasInput) {
          const matchedDinas = dinasList.find(d => 
            d.namaDinas.toLowerCase().includes(String(namaDinasInput).toLowerCase())
          );
          if (matchedDinas) resolvedDinasId = matchedDinas.id;
        }

        return {
          posisi: row["Posisi / Pekerjaan"] || row["Posisi"] || row["posisi"],
          kuota: parseInt(row["Kuota"] || row["kuota"] || "1"),
          deskripsi: row["Deskripsi"] || row["deskripsi"] || "",
          dinasId: resolvedDinasId
        };
      }).filter(l => l.posisi && !String(l.posisi).includes("Contoh:") && l.dinasId);

      if (formattedData.length === 0) {
        throw new Error("Format Excel tidak sesuai atau tidak menemukan kecocokan Dinas. Pastikan ada kolom 'Posisi' dan 'Nama Instansi' yang valid.");
      }

      const res = await importBatchLowongan(formattedData);
      
      if (res?.error) {
        throw new Error(res.error);
      }

      MySwal.fire({
        icon: "success",
        title: "Berhasil!",
        text: `${res.count} Data Lowongan berhasil diimport.`,
        timer: 2000,
        showConfirmButton: false
      });
    } catch (err: any) {
      MySwal.fire({
        icon: "error",
        title: "Gagal Import",
        text: err.message || "Terjadi kesalahan saat membaca file Excel."
      });
    } finally {
      setIsImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div className="flex items-center gap-2">
      <input 
        type="file" 
        accept=".xlsx, .xls" 
        className="hidden" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
      />
      
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="outline" className="gap-2" />}>
            {isImporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <MoreHorizontal className="w-4 h-4" />}
            <span className="hidden sm:inline">Export / Import</span>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuItem onClick={handleExportExcel} className="cursor-pointer gap-2">
            <Download className="w-4 h-4 text-emerald-600" /> Export Data (Excel)
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleExportPDF} className="cursor-pointer gap-2">
            <FileText className="w-4 h-4 text-red-600" /> Export Data (PDF)
          </DropdownMenuItem>
          <div className="h-px bg-border my-1" />
          <DropdownMenuItem onClick={handleDownloadTemplate} className="cursor-pointer gap-2">
            <Download className="w-4 h-4 text-amber-600" /> Download Template Import
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleImportClick} disabled={isImporting} className="cursor-pointer gap-2">
            <Upload className="w-4 h-4 text-indigo-600" /> Import Data (Excel)
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
