import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getAdminSystemConfig } from "@/app/actions/settings";
import { SettingsClient } from "./settings-client";

export default async function SettingsPage() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "SUPER_ADMIN") {
    redirect("/login");
  }

  const initialConfig = await getAdminSystemConfig();

  return (
    <div className="w-full pb-10">
      <SettingsClient initialConfig={initialConfig} />
    </div>
  );
}
