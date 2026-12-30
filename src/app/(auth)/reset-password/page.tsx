import { Suspense } from "react";
import { getSystemConfig } from "@/app/actions/settings";
import ResetPasswordClient from "./reset-password-client";
import { Loader2 } from "lucide-react";

export const metadata = {
  title: "Atur Ulang Kata Sandi - SIMAGANG",
  description: "Atur ulang kata sandi akun SIMAGANG Anda.",
  alternates: {
    canonical: "/reset-password",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default async function ResetPasswordPage() {
  const config = await getSystemConfig();

  return (
    <Suspense
      fallback={
        <div className="min-h-screen w-full flex items-center justify-center bg-emerald-50/50 dark:bg-background">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
        </div>
      }
    >
      <ResetPasswordClient appLogo={config?.appLogo} />
    </Suspense>
  );
}
