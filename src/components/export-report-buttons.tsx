"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { FileSpreadsheet, Printer, Loader2, Download } from "lucide-react";
import { PEMKAB_BEKASI_LOGO } from "@/lib/official-logo";

export type ExportReportProps = {
  title: string;
  subtitle?: string;
  dinasName?: string;
  filename: string;
  headers: string[];
  rows: (string | number | null | undefined)[][];
  summaryStats?: { label: string; value: string | number }[];
  className?: string;
  buttonSize?: "sm" | "default";
};

export function ExportReportButtons({
  title,
  subtitle,
  dinasName = "Pemerintah Kabupaten Bekasi",
  filename,
  headers,
  rows,
  summaryStats,
  className = "",
  buttonSize = "sm",
}: ExportReportProps) {
  const [isExportingCsv, setIsExportingCsv] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);

  // 1. Ekspor ke format CSV (UTF-8 dengan BOM agar terbaca di Excel)
  const handleExportCsv = () => {
    setIsExportingCsv(true);
    try {
      const fullHeaders = ["No", ...headers];
      const numberedRows = rows.map((row, idx) => [
        idx + 1,
        ...row.map((val) => (val === null || val === undefined ? "" : String(val))),
      ]);

      const escapeCsvCell = (cell: any) => {
        const str = String(cell ?? "");
        if (str.includes(",") || str.includes('"') || str.includes("\n") || str.includes(";")) {
          return `"${str.replace(/"/g, '""')}"`;
        }
        return str;
      };

      const csvContent =
        "\uFEFF" +
        [
          fullHeaders.map(escapeCsvCell).join(","),
          ...numberedRows.map((row) => row.map(escapeCsvCell).join(",")),
        ].join("\r\n");

      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const dateStr = new Date().toISOString().split("T")[0];
      link.setAttribute("href", url);
      link.setAttribute("download", `${filename}_${dateStr}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Gagal mengekspor CSV:", err);
    } finally {
      setIsExportingCsv(false);
    }
  };

  // 2. Cetak Laporan PDF Resmi dengan Kop Pemkab Bekasi
  const handlePrintPdf = () => {
    setIsPrinting(true);
    try {
      const fullHeaders = ["No", ...headers];
      const numberedRows = rows.map((row, idx) => [
        idx + 1,
        ...row.map((val) => (val === null || val === undefined || val === "" ? "-" : String(val))),
      ]);

      const now = new Date();
      const tanggalCetak = now.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });

      const printWindow = window.open("", "_blank");
      if (!printWindow) {
        alert("Popup diblokir oleh browser. Harap izinkan popup untuk mencetak laporan.");
        setIsPrinting(false);
        return;
      }

      const summaryHtml = summaryStats && summaryStats.length > 0
        ? `
        <div style="display: flex; gap: 15px; margin-bottom: 18px; flex-wrap: wrap;">
          ${summaryStats
            .map(
              (stat) => `
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 8px 14px; flex: 1; min-width: 120px;">
              <div style="font-size: 10px; color: #64748b; font-weight: 700; text-transform: uppercase;">${stat.label}</div>
              <div style="font-size: 16px; color: #0f172a; font-weight: 800;">${stat.value}</div>
            </div>
          `
            )
            .join("")}
        </div>
      `
        : "";

      const tableRowsHtml = numberedRows
        .map(
          (row, rIdx) => `
        <tr style="background-color: ${rIdx % 2 === 0 ? "#ffffff" : "#f8fafc"};">
          ${row
            .map(
              (cell, cIdx) => `
            <td style="padding: 7px 9px; border: 1px solid #cbd5e1; font-size: 11px; color: #1e293b; text-align: ${cIdx === 0 ? "center" : "left"}; vertical-align: middle;">
              ${cell}
            </td>
          `
            )
            .join("")}
        </tr>
      `
        )
        .join("");

      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>${title} - ${dinasName}</title>
            <style>
              @page {
                size: A4 landscape;
                margin: 12mm 15mm;
              }
              body {
                margin: 0;
                padding: 15px;
                font-family: Arial, Helvetica, sans-serif;
                color: #0f172a;
                background-color: #ffffff;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
              }
              .header-kop {
                display: flex;
                align-items: center;
                gap: 15px;
                border-bottom: 2px solid #047857;
                padding-bottom: 12px;
                margin-bottom: 15px;
              }
              .logo {
                width: 58px;
                height: 68px;
                object-fit: contain;
              }
              .kop-text h2 {
                margin: 0;
                font-size: 16px;
                font-weight: 900;
                color: #064e3b;
                text-transform: uppercase;
                letter-spacing: 0.5px;
              }
              .kop-text h3 {
                margin: 2px 0 0;
                font-size: 14px;
                font-weight: 800;
                color: #047857;
                text-transform: uppercase;
              }
              .kop-text p {
                margin: 2px 0 0;
                font-size: 10px;
                color: #475569;
              }
              .report-title-box {
                text-align: center;
                margin: 15px 0;
              }
              .report-title {
                font-size: 15px;
                font-weight: 800;
                text-transform: uppercase;
                color: #0f172a;
                margin: 0;
              }
              .report-sub {
                font-size: 11px;
                color: #64748b;
                margin: 3px 0 0;
              }
              table {
                width: 100%;
                border-collapse: collapse;
                margin-bottom: 20px;
              }
              th {
                background-color: #047857;
                color: #ffffff;
                padding: 8px 9px;
                font-size: 11px;
                font-weight: 800;
                text-align: left;
                border: 1px solid #065f46;
                text-transform: uppercase;
                letter-spacing: 0.3px;
              }
              th:first-child {
                text-align: center;
                width: 40px;
              }
              .footer-signature {
                margin-top: 30px;
                display: flex;
                justify-content: space-between;
                page-break-inside: avoid;
              }
              .sig-block {
                text-align: center;
                font-size: 11px;
                min-width: 200px;
              }
            </style>
          </head>
          <body>
            <!-- Kop Resmi Pemkab Bekasi -->
            <div class="header-kop">
              <img src="${PEMKAB_BEKASI_LOGO}" alt="Logo Pemkab Bekasi" class="logo" />
              <div class="kop-text">
                <h2>Pemerintah Kabupaten Bekasi</h2>
                <h3>${dinasName}</h3>
                <p>Kompleks Perkantoran Pemerintah Kabupaten Bekasi, Desa Sukamahi, Kec. Cikarang Pusat, Kab. Bekasi, Jawa Barat 17530</p>
                <p>Portal Resmi Sistem Informasi Magang Daerah (SIMAGANG) • Laporan Resmi</p>
              </div>
            </div>

            <!-- Judul Laporan -->
            <div class="report-title-box">
              <h1 class="report-title">${title}</h1>
              ${subtitle ? `<p class="report-sub">${subtitle}</p>` : ""}
              <p class="report-sub">Dicetak pada: <strong>${tanggalCetak}</strong> | Total Catatan: <strong>${numberedRows.length} Data</strong></p>
            </div>

            <!-- Ringkasan Statistik -->
            ${summaryHtml}

            <!-- Tabel Data -->
            <table>
              <thead>
                <tr>
                  ${fullHeaders.map((h, i) => `<th style="${i === 0 ? 'text-align:center;' : ''}">${h}</th>`).join("")}
                </tr>
              </thead>
              <tbody>
                ${tableRowsHtml}
              </tbody>
            </table>

            <!-- Tanda Tangan & Pengesahan -->
            <div class="footer-signature">
              <div class="sig-block" style="text-align: left;">
                <p style="margin: 0; color: #64748b; font-size: 10px;">Keterangan Dokumen:</p>
                <p style="margin: 2px 0; font-size: 10px; color: #475569;">Laporan dihasilkan otomatis oleh sistem SIMAGANG.</p>
                <p style="margin: 0; font-size: 10px; color: #475569;">Keaslian data dapat diverifikasi melalui portal resmi.</p>
              </div>
              <div class="sig-block">
                <p style="margin: 0;">Cikarang Pusat, ${tanggalCetak}</p>
                <p style="margin: 2px 0 60px 0; font-weight: 700;">Pengelola Program Magang Instansi,</p>
                <p style="margin: 0; font-weight: 800; text-decoration: underline;">${dinasName}</p>
                <p style="margin: 0; color: #64748b; font-size: 10px;">Pemerintah Kabupaten Bekasi</p>
              </div>
            </div>

            <script>
              window.onload = function() {
                window.print();
              };
            </script>
          </body>
        </html>
      `);
      printWindow.document.close();
    } catch (err) {
      console.error("Gagal mencetak laporan PDF:", err);
    } finally {
      setIsPrinting(false);
    }
  };

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {/* Tombol Ekspor CSV */}
      <Button
        type="button"
        variant="outline"
        size={buttonSize}
        onClick={handleExportCsv}
        disabled={isExportingCsv || rows.length === 0}
        className="gap-1.5 text-xs font-semibold border-emerald-500/30 text-emerald-700 bg-emerald-50/50 hover:bg-emerald-100 hover:text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300 dark:border-emerald-800/40 cursor-pointer shadow-none"
        title="Unduh data dalam format CSV / Microsoft Excel"
      >
        {isExportingCsv ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
        )}
        <span>Ekspor CSV</span>
      </Button>

      {/* Tombol Cetak Laporan PDF */}
      <Button
        type="button"
        variant="outline"
        size={buttonSize}
        onClick={handlePrintPdf}
        disabled={isPrinting || rows.length === 0}
        className="gap-1.5 text-xs font-semibold border-indigo-500/30 text-indigo-700 bg-indigo-50/50 hover:bg-indigo-100 hover:text-indigo-800 dark:bg-indigo-950/30 dark:text-indigo-300 dark:border-indigo-800/40 cursor-pointer shadow-none"
        title="Cetak atau simpan laporan resmi dalam format PDF ber-Kop Dinas"
      >
        {isPrinting ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <Printer className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
        )}
        <span>Laporan PDF</span>
      </Button>
    </div>
  );
}
