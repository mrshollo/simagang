"use server";

import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { encryptSecret, isUnsafeSmtpHost } from "@/lib/crypto";

const PUBLIC_CONFIG_SELECT = {
  id: true,
  isRegistrationOpen: true,
  isMaintenanceMode: true,
  announcementText: true,
  announcementIsActive: true,
  maxUploadSizeMb: true,
  contactEmail: true,
  contactPhone: true,
  appLogo: true,
  appName: true,
  appSubTitle: true,
  footerText: true,
  seoTitle: true,
  seoDescription: true,
  seoKeywords: true,
  seoImage: true,
  seoIndexingEnabled: true,
  seoCanonicalUrl: true,
  seoAuthor: true,
  googleSiteVerification: true,
  bingSiteVerification: true,
  googleAnalyticsId: true,
  googleTagManagerId: true,
  customHeadScripts: true,
  mailAcceptedMessage: true,
  mailRejectedMessage: true,
  mailVerificationMessage: true,
  mailResetPasswordMessage: true,
  mailTheme: true,
  updatedAt: true,
} as const;

/**
 * Public-safe config loader: NEVER returns SMTP credentials (smtpHost/smtpPort/smtpUser/smtpPass).
 */
export async function getSystemConfig() {
  let config = await prisma.systemConfig.findUnique({
    where: { id: 1 },
    select: PUBLIC_CONFIG_SELECT,
  });

  if (!config) {
    try {
      config = await prisma.systemConfig.upsert({
        where: { id: 1 },
        update: {},
        create: { id: 1 },
        select: PUBLIC_CONFIG_SELECT,
      });
    } catch {
      config = await prisma.systemConfig.findUnique({
        where: { id: 1 },
        select: PUBLIC_CONFIG_SELECT,
      });
    }
  }

  return config!;
}

/**
 * Super Admin-only config loader: returns SMTP metadata with smtpPass ALWAYS stripped (never plaintext).
 */
export async function getAdminSystemConfig() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "SUPER_ADMIN") {
    throw new Error("Akses ditolak");
  }

  const row = await prisma.systemConfig.findUnique({ where: { id: 1 } });
  if (!row) {
    const created = await prisma.systemConfig.create({ data: { id: 1 } });
    return { ...created, smtpPass: "", hasSmtpPass: false };
  }

  return {
    ...row,
    smtpPass: "",
    hasSmtpPass: Boolean(row.smtpPass && row.smtpPass.trim()),
  };
}

export async function updateSystemConfig(formData: FormData) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "SUPER_ADMIN") {
    return { error: "Akses ditolak" };
  }

  try {
    const current = await prisma.systemConfig.findUnique({ where: { id: 1 } });

    const isRegistrationOpen = formData.get("isRegistrationOpen") === "true";
    const isMaintenanceMode = formData.get("isMaintenanceMode") === "true";
    const announcementIsActive = formData.get("announcementIsActive") === "true";
    const announcementText = formData.get("announcementText") as string;
    const rawUploadMb = formData.get("maxUploadSizeMb") ? parseInt(formData.get("maxUploadSizeMb") as string, 10) : 5;
    const maxUploadSizeMb = Number.isFinite(rawUploadMb) ? Math.max(1, Math.min(20, rawUploadMb)) : 5;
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

    const smtpHost = String(formData.get("smtpHost") || "").trim();
    if (smtpHost && isUnsafeSmtpHost(smtpHost)) {
      return { error: "SMTP Host tidak valid atau mengarah ke jaringan internal." };
    }
    const rawPort = formData.get("smtpPort") ? parseInt(formData.get("smtpPort") as string, 10) : null;
    const smtpPort = rawPort && Number.isFinite(rawPort) && rawPort >= 1 && rawPort <= 65535 ? rawPort : null;
    const smtpUser = String(formData.get("smtpUser") || "").replace(/[\r\n"]/g, "").trim();
    const rawSmtpPass = String(formData.get("smtpPass") || "").trim();
    // Preserve existing encrypted password if left empty or masked
    const smtpPass =
      rawSmtpPass && !rawSmtpPass.includes("••••")
        ? encryptSecret(rawSmtpPass)
        : current?.smtpPass || null;
    const smtpSenderName = String(formData.get("smtpSenderName") || "").replace(/[\r\n"]/g, "").trim().slice(0, 100);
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
      smtpHost: smtpHost || null,
      smtpPort,
      smtpUser: smtpUser || null,
      smtpPass,
      smtpSenderName: smtpSenderName || null,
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
      },
    });

    return { success: true };
  } catch (error) {
    console.error("Failed to update system config:", error);
    return { error: "Gagal menyimpan pengaturan" };
  }
}
