"use server";

import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function getSystemConfig() {
  let config = await prisma.systemConfig.findUnique({
    where: { id: 1 }
  });

  if (!config) {
    try {
      config = await prisma.systemConfig.upsert({
        where: { id: 1 },
        update: {},
        create: {
          id: 1,
        }
      });
    } catch {
      config = await prisma.systemConfig.findUnique({
        where: { id: 1 }
      });
    }
  }

  return config!;
}

export async function updateSystemConfig(formData: FormData) {
  const session = await getServerSession(authOptions);
  
  if (!session || session.user.role !== "SUPER_ADMIN") {
    return { error: "Akses ditolak" };
  }

  try {
    const isRegistrationOpen = formData.get("isRegistrationOpen") === "true";
    const isMaintenanceMode = formData.get("isMaintenanceMode") === "true";
    const announcementIsActive = formData.get("announcementIsActive") === "true";
    const announcementText = formData.get("announcementText") as string;
    const maxUploadSizeMb = formData.get("maxUploadSizeMb") ? parseInt(formData.get("maxUploadSizeMb") as string) : 5;
    const contactEmail = formData.get("contactEmail") as string;
    const contactPhone = formData.get("contactPhone") as string;

    const appName = formData.get("appName") as string;
    const appSubTitle = formData.get("appSubTitle") as string;
    const footerText = formData.get("footerText") as string;

    const seoTitle = formData.get("seoTitle") as string;
    const seoDescription = formData.get("seoDescription") as string;
    const seoKeywords = formData.get("seoKeywords") as string;
    const seoIndexingEnabled = formData.get("seoIndexingEnabled") !== "false";
    const googleSiteVerification = (formData.get("googleSiteVerification") as string) || null;
    const bingSiteVerification = (formData.get("bingSiteVerification") as string) || null;
    const googleAnalyticsId = (formData.get("googleAnalyticsId") as string) || null;
    const googleTagManagerId = (formData.get("googleTagManagerId") as string) || null;
    const seoCanonicalUrl = (formData.get("seoCanonicalUrl") as string) || null;
    const seoAuthor = (formData.get("seoAuthor") as string) || "Pemerintah Kabupaten Bekasi";
    const customHeadScripts = (formData.get("customHeadScripts") as string) || null;

    const smtpHost = formData.get("smtpHost") as string;
    const smtpPort = formData.get("smtpPort") ? parseInt(formData.get("smtpPort") as string) : null;
    const smtpUser = formData.get("smtpUser") as string;
    const smtpPass = formData.get("smtpPass") as string;
    const smtpSenderName = formData.get("smtpSenderName") as string;
    const appLogo = formData.get("appLogo") as string;
    const seoImage = formData.get("seoImage") as string;
    const mailAcceptedMessage = (formData.get("mailAcceptedMessage") as string) || null;
    const mailRejectedMessage = (formData.get("mailRejectedMessage") as string) || null;
    const mailVerificationMessage = (formData.get("mailVerificationMessage") as string) || null;
    const mailResetPasswordMessage = (formData.get("mailResetPasswordMessage") as string) || null;
    const mailTheme = (formData.get("mailTheme") as string) || "emerald";

    const dataToSave = {
      isRegistrationOpen,
      isMaintenanceMode,
      announcementIsActive,
      announcementText,
      maxUploadSizeMb,
      contactEmail,
      contactPhone,
      appName,
      appSubTitle,
      footerText,
      seoTitle,
      seoDescription,
      seoKeywords,
      seoImage,
      seoIndexingEnabled,
      seoCanonicalUrl,
      seoAuthor,
      googleSiteVerification,
      bingSiteVerification,
      googleAnalyticsId,
      googleTagManagerId,
      customHeadScripts,
      smtpHost,
      smtpPort,
      smtpUser,
      smtpPass,
      smtpSenderName,
      appLogo,
      mailAcceptedMessage,
      mailRejectedMessage,
      mailVerificationMessage,
      mailResetPasswordMessage,
      mailTheme,
    };

    await prisma.systemConfig.upsert({
      where: { id: 1 },
      update: dataToSave,
      create: {
        id: 1,
        ...dataToSave,
      }
    });

    return { success: true };
  } catch (error) {
    console.error("Failed to update system config:", error);
    return { error: "Gagal menyimpan pengaturan" };
  }
}
