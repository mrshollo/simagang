import type { Metadata } from "next";
import { getSystemConfig } from "@/app/actions/settings";
import RegisterClient from "./register-client";

export const metadata: Metadata = {
  title: "Daftar Akun Peserta - SIMAGANG Kabupaten Bekasi",
  description: "Buat akun peserta magang resmi di portal SIMAGANG Pemerintah Kabupaten Bekasi secara gratis.",
  alternates: {
    canonical: "/register",
  },
};

export default async function RegisterPage() {
  const config = await getSystemConfig();

  return (
    <RegisterClient isRegistrationOpen={config.isRegistrationOpen} appLogo={config.appLogo} />
  );
}
