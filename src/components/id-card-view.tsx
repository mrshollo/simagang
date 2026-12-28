"use client";

import React from "react";
import QRCode from "qrcode";
import { PEMKAB_BEKASI_LOGO } from "@/lib/official-logo";
import { ShieldCheck, School, Building2, Briefcase, Calendar, Award } from "lucide-react";

export type IdCardData = {
  id: string;
  namaLengkap: string;
  nik?: string | null;
  fotoProfile?: string | null;
  asalKampus?: string | null;
  jurusan?: string | null;
  jenjangPendidikan?: string | null;
  noTelp?: string | null;
  statusMagang?: string;
  dinasName?: string | null;
  posisi?: string | null;
  tanggalMulai?: Date | string | null;
  tanggalSelesai?: Date | string | null;
};

// Generasi QR Code Resmi yang 100% Valid & Dapat Discan oleh Kamera HP
function SvgQrCode({ value }: { value: string }) {
  const [dataUrl, setDataUrl] = React.useState<string>("");
  const [targetUrl, setTargetUrl] = React.useState<string>(`https://simagang.marsx.id/verifikasi/peserta/${value}`);

  React.useEffect(() => {
    let isMounted = true;
    
    // Tentukan domain dasar untuk URL verifikasi
    let baseUrl = "https://simagang.marsx.id";
    if (typeof window !== "undefined" && window.location.origin) {
      const hostname = window.location.hostname;
      // Jika diakses dari domain produksi/publik (bukan localhost/127.0.0.1)
      if (hostname !== "localhost" && hostname !== "127.0.0.1" && !hostname.startsWith("192.168.")) {
        baseUrl = window.location.origin;
      }
    }

    const fullUrl = `${baseUrl}/verifikasi/peserta/${value}`;
    if (isMounted) {
      setTargetUrl(fullUrl);
    }

    QRCode.toDataURL(fullUrl, {
      width: 180,
      margin: 1,
      color: {
        dark: "#0f172a",
        light: "#ffffff",
      },
      errorCorrectionLevel: "M",
    })
      .then((url) => {
        if (isMounted) setDataUrl(url);
      })
      .catch((err) => {
        console.error("Gagal membuat QR Code:", err);
      });

    return () => {
      isMounted = false;
    };
  }, [value]);

  return (
    <a
      href={targetUrl}
      target="_blank"
      rel="noopener noreferrer"
      style={{
        width: "50px",
        height: "50px",
        background: "#ffffff",
        padding: "2px",
        borderRadius: "6px",
        border: "1.2px solid #cbd5e1",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        boxShadow: "0 1px 2px rgba(0,0,0,0.06)",
        overflow: "hidden",
        textDecoration: "none",
        cursor: "pointer",
        position: "relative",
      }}
      title={`Pindai dengan kamera HP atau klik untuk membuka verifikasi keaslian ID: ${value}`}
    >
      {dataUrl ? (
        <img
          src={dataUrl}
          alt="QR Code Verifikasi Resmi"
          style={{
            width: "100%",
            height: "100%",
            display: "block",
            imageRendering: "pixelated",
          }}
        />
      ) : (
        <div style={{ width: "100%", height: "100%", background: "#f8fafc" }} />
      )}
    </a>
  );
}

export function IdCardFront({ data }: { data: IdCardData }) {
  const jenjang = data.jenjangPendidikan || "S1";
  const kampusLabel = jenjang === "SMK" ? "Asal Sekolah" : "Perguruan Tinggi";
  const dinas = data.dinasName || "Pemerintah Kabupaten Bekasi";
  const posisi = data.posisi || "Peserta Magang";

  return (
    <div
      className="id-card-front"
      style={{
        width: "78mm",
        height: "116mm",
        boxSizing: "border-box",
        background: "#ffffff",
        borderRadius: "14px",
        border: "1.5px solid #059669",
        overflow: "hidden",
        position: "relative",
        display: "flex",
        flexDirection: "column",
        boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.15), 0 8px 10px -6px rgba(0, 0, 0, 0.1)",
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        WebkitPrintColorAdjust: "exact",
        printColorAdjust: "exact",
      }}
    >
      {/* Lanyard Hole Punch Area */}
      <div
        style={{
          width: "100%",
          height: "16px",
          background: "#064e3b",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <div
          style={{
            width: "36px",
            height: "5px",
            background: "#ffffff",
            borderRadius: "999px",
            border: "1px solid rgba(0,0,0,0.25)",
            boxShadow: "inset 0 1px 2px rgba(0,0,0,0.3)",
          }}
        />
      </div>

      {/* Header Kop Resmi Pemkab Bekasi */}
      <div
        style={{
          background: "linear-gradient(135deg, #064e3b 0%, #047857 60%, #059669 100%)",
          color: "#ffffff",
          padding: "8px 10px 6px",
          display: "flex",
          alignItems: "center",
          gap: "8px",
          borderBottom: "2px solid #f59e0b",
          position: "relative",
        }}
      >
        {/* Logo Resmi Pemkab Bekasi */}
        <div
          style={{
            width: "38px",
            height: "44px",
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "rgba(255, 255, 255, 0.15)",
            borderRadius: "6px",
            padding: "2px",
            border: "1px solid rgba(255, 255, 255, 0.3)",
          }}
        >
          <img
            src={PEMKAB_BEKASI_LOGO}
            alt="Logo Pemkab Bekasi"
            style={{
              maxWidth: "100%",
              maxHeight: "100%",
              objectFit: "contain",
              display: "block",
            }}
          />
        </div>

        {/* Instansi Title */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <h2
            style={{
              fontSize: "10px",
              fontWeight: 900,
              letterSpacing: "0.5px",
              textTransform: "uppercase",
              margin: 0,
              lineHeight: 1.2,
              color: "#ffffff",
              textShadow: "0 1px 2px rgba(0,0,0,0.4)",
            }}
          >
            PEMERINTAH KAB. BEKASI
          </h2>
          <p
            style={{
              fontSize: "7.5px",
              fontWeight: 700,
              letterSpacing: "1px",
              color: "#fef08a",
              textTransform: "uppercase",
              margin: "1px 0 0 0",
              lineHeight: 1.1,
            }}
          >
            PORTAL MAGANG RESMI • SIMAGANG
          </p>
        </div>
      </div>

      {/* Golden Ribbon Header */}
      <div
        style={{
          background: "linear-gradient(90deg, #b45309 0%, #f59e0b 50%, #b45309 100%)",
          color: "#451a03",
          fontSize: "8.5px",
          fontWeight: 900,
          padding: "3px 0",
          textAlign: "center",
          letterSpacing: "1.2px",
          textTransform: "uppercase",
          borderBottom: "1px solid #78350f",
        }}
      >
        KARTU TANDA PESERTA MAGANG
      </div>

      {/* Card Content Body */}
      <div
        style={{
          padding: "10px 10px 6px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          flex: 1,
          background: "#ffffff",
          position: "relative",
        }}
      >
        {/* Frame Foto Formal */}
        <div
          style={{
            width: "82px",
            height: "106px",
            borderRadius: "8px",
            border: "2px solid #059669",
            outline: "2px solid #f59e0b",
            overflow: "hidden",
            boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.15)",
            marginBottom: "8px",
            background: "#f1f5f9",
            position: "relative",
            flexShrink: 0,
          }}
        >
          {data.fotoProfile ? (
            <img
              src={data.fotoProfile}
              alt={data.namaLengkap}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "center 15%",
                display: "block",
              }}
            />
          ) : (
            <div
              style={{
                width: "100%",
                height: "100%",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                color: "#94a3b8",
                padding: "4px",
                textAlign: "center",
              }}
            >
              <span style={{ fontSize: "28px" }}>👤</span>
              <span style={{ fontSize: "7px", fontWeight: 700, marginTop: "2px" }}>FOTO BELUM ADA</span>
            </div>
          )}
        </div>

        {/* Nama Lengkap */}
        <h1
          style={{
            fontSize: "13px",
            fontWeight: 900,
            color: "#0f172a",
            margin: "0 0 2px 0",
            lineHeight: 1.15,
            textAlign: "center",
            textTransform: "uppercase",
            maxWidth: "100%",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
          title={data.namaLengkap}
        >
          {data.namaLengkap}
        </h1>

        {/* NIK / Identitas Badge */}
        <div
          style={{
            fontSize: "8px",
            fontFamily: "monospace",
            fontWeight: 800,
            color: "#047857",
            background: "#ecfdf5",
            padding: "2px 8px",
            borderRadius: "999px",
            border: "1px solid #a7f3d0",
            marginBottom: "6px",
            display: "inline-block",
          }}
        >
          {data.nik && data.nik.length >= 4
            ? `NIK: ************${data.nik.slice(-4)}`
            : `ID: ${data.id.slice(-8).toUpperCase()}`}
        </div>

        {/* Data Box Akademik & Penugasan */}
        <div
          style={{
            width: "100%",
            background: "#f8fafc",
            border: "1px solid #e2e8f0",
            borderRadius: "8px",
            padding: "5px 7px",
            marginBottom: "6px",
            textAlign: "left",
            boxSizing: "border-box",
          }}
        >
          {/* Asal Kampus / Sekolah */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "2px" }}>
            <span style={{ fontSize: "7px", color: "#64748b", fontWeight: 700, textTransform: "uppercase" }}>
              {kampusLabel} ({jenjang})
            </span>
            <span style={{ fontSize: "7px", color: "#059669", fontWeight: 800 }}>RESMI</span>
          </div>
          <div
            style={{
              fontSize: "8.5px",
              fontWeight: 800,
              color: "#1e293b",
              lineHeight: 1.15,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
              marginBottom: "1px",
            }}
          >
            {data.asalKampus || "-"}
          </div>
          <div
            style={{
              fontSize: "7.5px",
              color: "#475569",
              lineHeight: 1.1,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
              marginBottom: "4px",
            }}
          >
            {data.jurusan || "-"}
          </div>

          <div style={{ width: "100%", height: "1px", background: "#e2e8f0", margin: "3px 0" }} />

          {/* Penugasan Dinas */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "2px" }}>
            <span style={{ fontSize: "7px", color: "#065f46", fontWeight: 800, textTransform: "uppercase" }}>
              INSTANSI PENUGASAN
            </span>
            <span
              style={{
                fontSize: "6.5px",
                fontWeight: 800,
                background: "#10b981",
                color: "#ffffff",
                padding: "1px 4px",
                borderRadius: "3px",
              }}
            >
              {data.statusMagang === "AKTIF_MAGANG" ? "AKTIF" : data.statusMagang === "SELESAI_MAGANG" ? "SELESAI" : "TERDAFTAR"}
            </span>
          </div>
          <div
            style={{
              fontSize: "8.5px",
              fontWeight: 800,
              color: "#047857",
              lineHeight: 1.15,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
            title={dinas}
          >
            {dinas}
          </div>
          <div
            style={{
              fontSize: "7.5px",
              fontWeight: 600,
              color: "#334155",
              lineHeight: 1.15,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            Divisi: {posisi}
          </div>
        </div>

        {/* Footer Verifikasi Web Resmi & QR Code */}
        <div
          style={{
            width: "100%",
            marginTop: "auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "8px",
            paddingTop: "5px",
            borderTop: "1px dashed #cbd5e1",
          }}
        >
          <div style={{ flex: 1, minWidth: 0, textAlign: "left" }}>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "3.5px",
                background: "#ecfdf5",
                color: "#047857",
                fontSize: "7px",
                fontWeight: 800,
                padding: "1.5px 5px",
                borderRadius: "4px",
                border: "1px solid #a7f3d0",
                textTransform: "uppercase",
                letterSpacing: "0.4px",
                marginBottom: "3px",
              }}
            >
              <ShieldCheck style={{ width: "9px", height: "9px" }} />
              VERIFIKASI RESMI
            </div>
            <p
              style={{
                fontSize: "6.8px",
                color: "#475569",
                margin: "0 0 2.5px 0",
                lineHeight: 1.25,
                fontWeight: 600,
              }}
            >
              Pindai QR Code untuk cek keaslian identitas peserta di portal SIMAGANG.
            </p>
            <div
              style={{
                fontSize: "6.8px",
                fontFamily: "monospace",
                fontWeight: 700,
                color: "#0f172a",
                letterSpacing: "0.2px",
                wordBreak: "break-all",
              }}
              title={`ID Registrasi: ${data.id}`}
            >
              ID: {data.id}
            </div>
          </div>

          <SvgQrCode value={data.id} />
        </div>
      </div>
    </div>
  );
}

export function IdCardBack({ data }: { data: IdCardData }) {
  return (
    <div
      className="id-card-back"
      style={{
        width: "78mm",
        height: "116mm",
        boxSizing: "border-box",
        background: "#ffffff",
        borderRadius: "14px",
        border: "1.5px solid #059669",
        overflow: "hidden",
        position: "relative",
        display: "flex",
        flexDirection: "column",
        boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.15), 0 8px 10px -6px rgba(0, 0, 0, 0.1)",
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        WebkitPrintColorAdjust: "exact",
        printColorAdjust: "exact",
      }}
    >
      {/* Lanyard Hole Punch Area */}
      <div
        style={{
          width: "100%",
          height: "16px",
          background: "#064e3b",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <div
          style={{
            width: "36px",
            height: "5px",
            background: "#ffffff",
            borderRadius: "999px",
            border: "1px solid rgba(0,0,0,0.25)",
            boxShadow: "inset 0 1px 2px rgba(0,0,0,0.3)",
          }}
        />
      </div>

      {/* Header Kop Sisi Belakang */}
      <div
        style={{
          background: "#064e3b",
          color: "#ffffff",
          padding: "6px 10px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "6px",
          borderBottom: "2px solid #f59e0b",
        }}
      >
        <img
          src={PEMKAB_BEKASI_LOGO}
          alt="Logo Pemkab Bekasi"
          style={{ width: "16px", height: "18px", objectFit: "contain", display: "block" }}
        />
        <h3
          style={{
            fontSize: "8.5px",
            fontWeight: 900,
            letterSpacing: "0.5px",
            textTransform: "uppercase",
            margin: 0,
            color: "#ffffff",
          }}
        >
          PEMERINTAH KABUPATEN BEKASI
        </h3>
      </div>

      {/* Ribbon Bar */}
      <div
        style={{
          background: "linear-gradient(90deg, #b45309 0%, #f59e0b 50%, #b45309 100%)",
          color: "#451a03",
          fontSize: "7.5px",
          fontWeight: 900,
          padding: "2.5px 0",
          textAlign: "center",
          letterSpacing: "0.8px",
          textTransform: "uppercase",
        }}
      >
        KETENTUAN DAN TATA TERTIB MAGANG
      </div>

      {/* Isi Ketentuan */}
      <div
        style={{
          padding: "10px 12px",
          display: "flex",
          flexDirection: "column",
          flex: 1,
          justifyContent: "space-between",
          background: "#ffffff",
          fontSize: "7.5px",
          color: "#334155",
          lineHeight: 1.35,
        }}
      >
        <ol style={{ margin: 0, paddingLeft: "14px" }}>
          <li style={{ marginBottom: "5px" }}>
            Kartu Tanda Peserta ini <strong>wajib selalu dikenakan</strong> selama jam dinas di lingkungan Pemerintah Kabupaten Bekasi.
          </li>
          <li style={{ marginBottom: "5px" }}>
            Peserta magang wajib menaati jam kerja kedinasan, pakaian dinas rapi, dan seluruh tata tertib yang berlaku.
          </li>
          <li style={{ marginBottom: "5px" }}>
            Kartu ini adalah identitas resmi dan <strong>tidak dapat dialihkan atau dipinjamkan</strong> kepada pihak lain.
          </li>
          <li style={{ marginBottom: "5px" }}>
            Apabila kartu ini hilang atau rusak, peserta wajib segera melapor kepada Pembimbing/Admin Instansi terkait.
          </li>
          <li>
            Penyalahgunaan tanda pengenal ini akan dikenakan sanksi pembatalan kepesertaan magang.
          </li>
        </ol>

        {/* Kotak Pengembalian Jika Menemukan */}
        <div
          style={{
            background: "#f8fafc",
            border: "1px dashed #94a3b8",
            borderRadius: "6px",
            padding: "5px 8px",
            textAlign: "center",
            marginTop: "6px",
          }}
        >
          <div style={{ fontSize: "7px", fontWeight: 800, color: "#065f46", textTransform: "uppercase" }}>
            Bila menemukan kartu ini, harap mengembalikan ke:
          </div>
          <div style={{ fontSize: "6.8px", color: "#475569", marginTop: "1px" }}>
            Kompleks Perkantoran Pemkab Bekasi, Desa Sukamahi, Kec. Cikarang Pusat, Kabupaten Bekasi, Jawa Barat 17530
          </div>
        </div>

        {/* Tanda Tangan & Cap Sah */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            marginTop: "6px",
            paddingTop: "4px",
            borderTop: "1px solid #e2e8f0",
          }}
        >
          <div style={{ textAlign: "left" }}>
            <span style={{ fontSize: "6.5px", color: "#64748b" }}>Terdaftar Resmi:</span>
            <div style={{ fontSize: "7.5px", fontWeight: 800, color: "#065f46" }}>PORTAL SIMAGANG</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <span style={{ fontSize: "6.5px", color: "#64748b" }}>An. BUPATI BEKASI</span>
            <div style={{ fontSize: "7.5px", fontWeight: 900, color: "#0f172a" }}>PEMKAB BEKASI</div>
          </div>
        </div>
      </div>
    </div>
  );
}
