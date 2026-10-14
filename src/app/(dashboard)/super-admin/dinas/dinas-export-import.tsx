"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Download, FileText, Upload, Loader2, MoreHorizontal } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import * as XLSX from "xlsx";
import { exportToExcel, exportToPDF } from "@/lib/exportUtils";
import { importBatchDinas } from "@/app/actions/dinas";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
const MySwal = withReactContent(Swal);

export function DinasExportImport({ dinasList }: { dinasList: any[] }) {
  const [isImporting, setIsImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExportExcel = () => {
    const data = dinasList.map(d => ({
      "Nama Dinas / Instansi": d.namaDinas,
      "Deskripsi": d.deskripsi || "-",
      "Jumlah Admin": d._count.admin,
      "Jumlah Lowongan": d._count.lowongan
    }));
    exportToExcel(data, "Data_Dinas_Instansi");
  };

  const handleExportPDF = () => {
    const headers = ["No", "Nama Dinas / Instansi", "Deskripsi", "Admin", "Lowongan"];
    const rows = dinasList.map((d, index) => [
      index + 1,
      d.namaDinas,
      d.deskripsi || "-",
      d._count.admin,
      d._count.lowongan
    ]);
    exportToPDF(headers, rows, "Data Dinas / Instansi", "Data_Dinas_Instansi");
  };

  const handleDownloadTemplate = () => {
    const templateData = [
      {
        "Nama Dinas / Instansi": "Contoh: Badan Kepegawaian Daerah",
        "Deskripsi": "Contoh: Dinas yang mengurus urusan kepegawaian..."
      }
    ];
    exportToExcel(templateData, "Template_Import_Dinas");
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

      const formattedData = jsonData.map(row => ({
        namaDinas: row["Nama Dinas / Instansi"] || row["Nama Dinas"] || row["namaDinas"],
        deskripsi: row["Deskripsi"] || row["deskripsi"] || ""
      })).filter(d => d.namaDinas && !String(d.namaDinas).includes("Contoh:"));

      if (formattedData.length === 0) {
        throw new Error("Format Excel tidak sesuai atau kosong. Pastikan ada kolom 'Nama Dinas' yang valid.");
      }

      const res = await importBatchDinas(formattedData);
      
      if (res?.error) {
        throw new Error(res.error);
      }

      MySwal.fire({
        icon: "success",
        title: "Berhasil!",
        text: `${res.count} Data Dinas berhasil diimport.`,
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
