import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Verifikasi Kartu Peserta - SIMAGANG Kabupaten Bekasi",
  description: "Periksa keaslian kartu tanda peserta magang resmi Pemerintah Kabupaten Bekasi menggunakan ID Registrasi atau QR Code.",
  alternates: {
    canonical: "/verifikasi",
  },
};

export default function VerifikasiLayout({ children }: { children: React.ReactNode }) {
  return children;
}
