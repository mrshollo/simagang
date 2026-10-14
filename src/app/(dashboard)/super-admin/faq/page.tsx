import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getFaqs } from "@/app/actions/faq";
import { FaqClient } from "./faq-client";

export default async function FaqPage() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "SUPER_ADMIN") {
    redirect("/login");
  }

  const faqs = await getFaqs();

  return (
    <div className="space-y-8 w-full max-w-none pb-10">
      <FaqClient initialFaqs={faqs} />
    </div>
  );
}
