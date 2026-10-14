import { getSystemConfig } from "@/app/actions/settings";
import RegisterClient from "./register-client";

export default async function RegisterPage() {
  const config = await getSystemConfig();

  return (
    <RegisterClient isRegistrationOpen={config.isRegistrationOpen} appLogo={config.appLogo} />
  );
}
