import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Masuk Portal - SIMAGANG Kabupaten Bekasi",
  description: "Masuk ke akun SIMAGANG Pemerintah Kabupaten Bekasi untuk mengelola pendaftaran dan status magang Anda.",
  alternates: {
    canonical: "/login",
  },
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
