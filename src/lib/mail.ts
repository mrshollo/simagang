import nodemailer from "nodemailer";
import prisma from "@/lib/prisma";
import { decryptSecret } from "@/lib/crypto";

/** Escape HTML special chars untuk mencegah XSS di template email */
function escapeHtml(text: string): string {
  if (!text) return "";
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

import { MAIL_THEMES, MailThemeConfig, getMailTheme } from "@/lib/mail-themes";
export { MAIL_THEMES, getMailTheme };
export type { MailThemeConfig };

async function getMailerConfig() {
  const config = await prisma.systemConfig.findUnique({ where: { id: 1 } });
  
  const smtpHost = config?.smtpHost || process.env.SMTP_HOST || "smtp.gmail.com";
  const smtpPort = config?.smtpPort || parseInt(process.env.SMTP_PORT || "465");
  const smtpUser = String(config?.smtpUser || process.env.SMTP_USER || "").replace(/[\r\n"]/g, "").trim();
  const rawPass = config?.smtpPass ? decryptSecret(config.smtpPass) : process.env.SMTP_PASS;
  const smtpPass = rawPass || "";

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpPort === 465,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });

  const senderName = String(config?.smtpSenderName || "SIMAGANG BKD").replace(/[\r\n"]/g, "").trim() || "SIMAGANG BKD";
  const rawLogo = config?.appLogo || null;
  const appLogo = rawLogo && (/^https?:\/\//i.test(rawLogo) || rawLogo.startsWith("/")) ? rawLogo : null;
  const baseUrl = (process.env.NEXTAUTH_URL || "https://simagang.marsx.id").replace(/\/$/, "");

  return { transporter, senderName, smtpUser, appLogo, baseUrl, config: config as any };
}

export async function sendVerificationEmail(email: string, token: string) {
  const { transporter, senderName, smtpUser, appLogo, baseUrl, config } = await getMailerConfig();
  const theme = getMailTheme(config?.mailTheme);

  const verificationUrl = `${baseUrl}/api/verify?token=${token}`;

  const verificationMessage = config?.mailVerificationMessage
    ? escapeHtml(config.mailVerificationMessage).replace(/\n/g, "<br/>")
    : "Terima kasih telah mendaftar di portal <strong>SIMAGANG</strong>. Selangkah lagi untuk menyelesaikan pendaftaran Anda. Silakan verifikasi alamat email Anda dengan mengklik tombol di bawah ini:";

  const mailOptions = {
    from: `"${senderName}" <${smtpUser}>`,
    to: email,
    subject: "Verifikasi Akun SIMAGANG Anda",
    html: `
      <!DOCTYPE html>
      <html lang="id">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f3f4f6;">
        <div style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
          <div style="background-color: #ffffff; border-radius: 16px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06); overflow: hidden;">
            <div style="background: ${theme.gradient}; padding: 32px 24px; text-align: center;">
              ${appLogo 
                ? `<img src="${appLogo}" alt="Logo" style="width: 64px; height: 64px; object-fit: contain; margin-bottom: 16px; background-color: white; padding: 8px; border-radius: 16px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);" />`
                : `<div style="width: 64px; height: 64px; background-color: white; border-radius: 16px; margin: 0 auto 16px auto; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);"><span style="font-size: 32px; font-weight: bold; color: ${theme.primary};">S</span></div>`
              }
              <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 800; letter-spacing: -0.025em;">SIMAGANG</h1>
              <p style="color: ${theme.subtextColor}; margin: 8px 0 0 0; font-size: 14px; font-weight: 500; text-transform: uppercase; letter-spacing: 0.05em;">Pemerintah Kabupaten Bekasi</p>
            </div>
            
            <div style="padding: 40px 32px;">
              <h2 style="color: #111827; font-size: 20px; font-weight: 700; margin: 0 0 16px 0;">Verifikasi Email Anda</h2>
              <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 0 0 24px 0;">
                ${verificationMessage}
              </p>
              
              <div style="text-align: center; margin: 32px 0;">
                <a href="${verificationUrl}" style="background-color: ${theme.primary}; color: #ffffff; padding: 14px 32px; text-decoration: none; border-radius: 10px; font-weight: 600; font-size: 16px; display: inline-block; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.2);">
                  Verifikasi Email Sekarang
                </a>
              </div>
              
              <div style="background-color: #f9fafb; border-radius: 8px; padding: 16px; margin-top: 32px; border: 1px solid #e5e7eb;">
                <p style="color: #6b7280; font-size: 13px; line-height: 1.5; margin: 0;">
                  Atau salin dan tempel tautan berikut di browser Anda:<br>
                  <a href="${verificationUrl}" style="color: ${theme.primary}; word-break: break-all; display: block; margin-top: 8px;">${verificationUrl}</a>
                </p>
              </div>
            </div>
          </div>
          
          <div style="text-align: center; color: #9ca3af; font-size: 13px; padding: 24px 0; line-height: 1.6;">
            <p style="margin: 0 0 8px 0;">Jika Anda tidak merasa mendaftar di SIMAGANG, abaikan email ini.</p>
            <p style="margin: 0;">&copy; ${new Date().getFullYear()} ${senderName}. Hak Cipta Dilindungi.</p>
          </div>
        </div>
      </body>
      </html>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log("Verification email sent: %s", info.messageId);
    return { success: true };
  } catch (error) {
    console.error("Error sending verification email:", error);
    return { success: false, error: "Gagal mengirim email verifikasi" };
  }
}

export async function sendKesbangpolNotificationEmail(
  email: string,
  namaMhs: string,
  status: "DISETUJUI" | "DITOLAK",
  fileSuratDinasUrl?: string,
  catatan?: string
) {
  const { transporter, senderName, smtpUser, appLogo } = await getMailerConfig();

  const isApproved = status === "DISETUJUI";
  const subject = isApproved ? "[SIMAGANG] Persetujuan Izin Magang Kesbangpol" : "[SIMAGANG] Penolakan Izin Magang Kesbangpol";
  const safeNamaMhs = escapeHtml(namaMhs);
  const safeCatatan = catatan ? escapeHtml(catatan) : null;
  
  const mailOptions = {
    from: `"${senderName}" <${smtpUser}>`,
    to: email,
    subject: subject,
    html: `
      <!DOCTYPE html>
      <html lang="id">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f3f4f6;">
        <div style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
          <div style="background-color: #ffffff; border-radius: 16px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); overflow: hidden;">
            <div style="background: linear-gradient(135deg, ${isApproved ? '#10b981 0%, #059669 100%' : '#ef4444 0%, #dc2626 100%'}); padding: 32px 24px; text-align: center;">
              ${appLogo ? `<img src="${appLogo}" alt="Logo" style="width: 54px; height: 54px; object-fit: contain; margin-bottom: 12px; background-color: white; padding: 6px; border-radius: 12px;" />` : ''}
              <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: 800;">SIMAGANG</h1>
              <p style="color: #ffffff; margin: 8px 0 0 0; font-size: 14px; opacity: 0.9;">Pemberitahuan Izin Kesbangpol</p>
            </div>
            <div style="padding: 40px 32px;">
              <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 0 0 16px 0;">Halo <strong>${safeNamaMhs}</strong>,</p>
              <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 0 0 24px 0;">
                Pengajuan izin magang Anda ke Badan Kesatuan Bangsa dan Politik (Kesbangpol) telah <span style="font-weight: 800; color: ${isApproved ? '#059669' : '#dc2626'};">${status}</span>.
              </p>
              
              ${safeCatatan ? `
              <div style="background-color: #f9fafb; border-left: 4px solid ${isApproved ? '#10b981' : '#ef4444'}; padding: 16px; margin-bottom: 24px; border-radius: 4px;">
                <p style="margin: 0; color: #4b5563; font-size: 14px;"><strong>Catatan dari Kesbangpol:</strong><br/>${safeCatatan}</p>
              </div>
              ` : ''}

              ${isApproved && fileSuratDinasUrl ? `
              <div style="text-align: center; margin: 32px 0;">
                <a href="${fileSuratDinasUrl}" style="background-color: #10b981; color: #ffffff; padding: 14px 32px; text-decoration: none; border-radius: 10px; font-weight: 600; font-size: 16px; display: inline-block; box-shadow: 0 4px 6px -1px rgba(16, 185, 129, 0.4);">
                  Unduh Surat Rekomendasi Kesbangpol
                </a>
              </div>
              ` : ''}
              
              <p style="color: #6b7280; font-size: 14px; margin: 0;">Silakan cek dashboard SIMAGANG Anda untuk detail lebih lanjut mengenai proses magang Anda.</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log("Kesbangpol notification email sent: %s", info.messageId);
    return { success: true };
  } catch (error) {
    console.error("Error sending Kesbangpol email:", error);
    return { success: false, error: "Gagal mengirim email notifikasi Kesbangpol" };
  }
}

/** Notifikasi Email Status Pendaftaran Magang (Diterima / ACC Dinas, Ditolak, Review, Selesai) */
export async function sendPendaftaranStatusEmail(params: {
  email: string;
  namaMhs: string;
  status: string;
  posisi: string;
  namaDinas: string;
  catatan?: string;
  tanggalMulai?: Date | null;
  tanggalSelesai?: Date | null;
  pendaftaranId?: string;
}) {
  const { transporter, senderName, smtpUser, appLogo, baseUrl, config } = await getMailerConfig();
  const theme = getMailTheme(config?.mailTheme);

  const isAccepted = params.status === "DITERIMA";
  const isRejected = params.status === "DITOLAK";
  const isReview = params.status === "REVIEW";
  const isSelesai = params.status === "SELESAI";

  let headerColor = theme.gradient;
  let statusBadgeColor = theme.primary;
  let subject = `[SIMAGANG] Selamat! Pendaftaran Magang Anda DITERIMA di ${params.namaDinas}`;
  let titleHeader = "Selamat! Lamaran Diterima (ACC)";
  let badgeText = "DITERIMA";

  if (isRejected) {
    headerColor = "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)";
    statusBadgeColor = "#ef4444";
    subject = `[SIMAGANG] Pemberitahuan Status Pendaftaran Magang - ${params.posisi}`;
    titleHeader = "Pemberitahuan Pendaftaran Magang";
    badgeText = "DITOLAK";
  } else if (isReview) {
    headerColor = "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)";
    statusBadgeColor = "#3b82f6";
    subject = `[SIMAGANG] Lamaran Magang Anda Sedang Ditinjau - ${params.posisi}`;
    titleHeader = "Berkas Sedang Ditinjau";
    badgeText = "SEDANG DITINJAU (REVIEW)";
  } else if (isSelesai) {
    headerColor = "linear-gradient(135deg, #059669 0%, #047857 100%)";
    statusBadgeColor = "#059669";
    subject = `[SIMAGANG] Selamat! Periode Magang Anda Telah Selesai - ${params.posisi}`;
    titleHeader = "Program Magang Telah Selesai";
    badgeText = "SELESAI MAGANG";
  } else {
    subject = `[SIMAGANG] Status Pendaftaran Magang Diperbarui: ${params.status}`;
    titleHeader = `Status Pendaftaran: ${params.status}`;
    badgeText = params.status;
  }

  const safeNama = escapeHtml(params.namaMhs);
  const safePosisi = escapeHtml(params.posisi);
  const safeDinas = escapeHtml(params.namaDinas);
  const safeCatatan = params.catatan ? escapeHtml(params.catatan) : null;

  const formatDate = (d?: Date | null) => {
    if (!d) return "-";
    try {
      return new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
    } catch {
      return "-";
    }
  };

  const periodeMagang = params.tanggalMulai && params.tanggalSelesai
    ? `${formatDate(params.tanggalMulai)} s/d ${formatDate(params.tanggalSelesai)}`
    : null;

  const dashboardUrl = `${baseUrl}/mahasiswa/pendaftaran`;

  const mailOptions = {
    from: `"${senderName}" <${smtpUser}>`,
    to: params.email,
    subject: subject,
    html: `
      <!DOCTYPE html>
      <html lang="id">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f3f4f6;">
        <div style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
          <div style="background-color: #ffffff; border-radius: 16px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); overflow: hidden;">
            <div style="background: ${headerColor}; padding: 32px 24px; text-align: center;">
              ${appLogo ? `<img src="${appLogo}" alt="Logo" style="width: 56px; height: 56px; object-fit: contain; margin-bottom: 12px; background-color: white; padding: 6px; border-radius: 14px;" />` : ''}
              <h1 style="color: #ffffff; margin: 0; font-size: 26px; font-weight: 800;">SIMAGANG</h1>
              <p style="color: #ffffff; margin: 6px 0 0 0; font-size: 14px; opacity: 0.95;">${titleHeader}</p>
            </div>
            
            <div style="padding: 36px 32px;">
              <p style="color: #374151; font-size: 16px; line-height: 1.6; margin: 0 0 16px 0;">
                Halo <strong>${safeNama}</strong>,
              </p>
              
              <p style="color: #4b5563; font-size: 15px; line-height: 1.6; margin: 0 0 20px 0;">
                ${isAccepted 
                  ? (config?.mailAcceptedMessage ? escapeHtml(config.mailAcceptedMessage).replace(/\n/g, "<br/>") : `Kabar baik! Lamaran magang Anda telah <strong>DISETUJUI (ACC)</strong> oleh instansi terkait.`) 
                  : isRejected 
                  ? (config?.mailRejectedMessage ? escapeHtml(config.mailRejectedMessage).replace(/\n/g, "<br/>") : `Terima kasih atas minat Anda. Berdasarkan seleksi berkas dari pihak instansi, lamaran magang Anda <strong>belum dapat diterima</strong> saat ini.`)
                  : isReview
                  ? `Berkas pendaftaran magang Anda sedang dalam tahap peninjauan (review) oleh instansi.`
                  : isSelesai
                  ? `Selamat atas keberhasilan Anda menyelesaikan program magang di Pemerintah Kabupaten Bekasi.`
                  : `Status pendaftaran magang Anda saat ini telah diperbarui.`}
              </p>

              <!-- Detail Card -->
              <div style="background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 12px; padding: 20px; margin-bottom: 24px;">
                <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
                  <tr>
                    <td style="padding: 6px 0; color: #6b7280; width: 140px;">Posisi:</td>
                    <td style="padding: 6px 0; color: #111827; font-weight: 600;">${safePosisi}</td>
                  </tr>
                  <tr>
                    <td style="padding: 6px 0; color: #6b7280;">Instansi / Dinas:</td>
                    <td style="padding: 6px 0; color: #111827; font-weight: 600;">${safeDinas}</td>
                  </tr>
                  <tr>
                    <td style="padding: 6px 0; color: #6b7280;">Status Terkini:</td>
                    <td style="padding: 6px 0;">
                      <span style="display: inline-block; background-color: ${statusBadgeColor}; color: #ffffff; padding: 3px 12px; border-radius: 9999px; font-size: 12px; font-weight: 700;">
                        ${badgeText}
                      </span>
                    </td>
                  </tr>
                  ${periodeMagang ? `
                  <tr>
                    <td style="padding: 6px 0; color: #6b7280;">Periode Magang:</td>
                    <td style="padding: 6px 0; color: #111827; font-weight: 600;">${periodeMagang}</td>
                  </tr>
                  ` : ''}
                </table>
              </div>

              ${safeCatatan ? `
              <div style="background-color: #fffbeb; border-left: 4px solid #f59e0b; padding: 16px; margin-bottom: 24px; border-radius: 4px;">
                <p style="margin: 0; color: #92400e; font-size: 14px;">
                  <strong>Catatan dari Instansi:</strong><br/>${safeCatatan}
                </p>
              </div>
              ` : ''}

              ${isAccepted ? `
              <div style="background-color: #ecfdf5; border: 1px solid #a7f3d0; padding: 16px; border-radius: 12px; margin-bottom: 24px;">
                <p style="margin: 0; color: #065f46; font-size: 13px; line-height: 1.6;">
                  <strong>Langkah Selanjutnya:</strong><br/>
                  Berkas Anda akan otomatis diproses untuk penerbitan surat izin dari Kesbangpol. Anda dapat memantau proses dan mengunduh surat penerimaan resmi di portal SIMAGANG.
                </p>
              </div>
              ` : ''}

              <div style="text-align: center; margin: 32px 0;">
                <a href="${dashboardUrl}" style="background-color: ${isRejected ? '#dc2626' : theme.primary}; color: #ffffff; padding: 14px 32px; text-decoration: none; border-radius: 10px; font-weight: 600; font-size: 15px; display: inline-block; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.2);">
                  Buka Portal SIMAGANG
                </a>
              </div>

              <p style="color: #6b7280; font-size: 13px; line-height: 1.5; margin: 0; border-top: 1px solid #f3f4f6; pt-4; padding-top: 16px;">
                Email ini dikirim secara otomatis oleh Sistem Informasi Magang (SIMAGANG) Pemerintah Kabupaten Bekasi.
              </p>
            </div>
          </div>
          
          <div style="text-align: center; color: #9ca3af; font-size: 12px; padding: 20px 0;">
            &copy; ${new Date().getFullYear()} ${senderName}. Hak Cipta Dilindungi.
          </div>
        </div>
      </body>
      </html>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log("Pendaftaran status email sent: %s", info.messageId);
    return { success: true };
  } catch (error) {
    console.error("Error sending pendaftaran status email:", error);
    return { success: false, error: "Gagal mengirim email status pendaftaran" };
  }
}

/** Notifikasi Email Permohonan Pindah Divisi */
export async function sendPermohonanPindahEmail(params: {
  email: string;
  namaMhs: string;
  status: "DISETUJUI" | "DITOLAK";
  lowonganAsal: string;
  lowonganTujuan: string;
  namaDinas: string;
  catatan?: string;
}) {
  const { transporter, senderName, smtpUser, appLogo, baseUrl } = await getMailerConfig();

  const isApproved = params.status === "DISETUJUI";
  const subject = `[SIMAGANG] Permohonan Pindah Divisi Telah ${params.status}`;
  const safeNama = escapeHtml(params.namaMhs);
  const safeAsal = escapeHtml(params.lowonganAsal);
  const safeTujuan = escapeHtml(params.lowonganTujuan);
  const safeDinas = escapeHtml(params.namaDinas);
  const safeCatatan = params.catatan ? escapeHtml(params.catatan) : null;

  const mailOptions = {
    from: `"${senderName}" <${smtpUser}>`,
    to: params.email,
    subject: subject,
    html: `
      <!DOCTYPE html>
      <html lang="id">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f3f4f6;">
        <div style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
          <div style="background-color: #ffffff; border-radius: 16px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); overflow: hidden;">
            <div style="background: linear-gradient(135deg, ${isApproved ? '#10b981 0%, #059669 100%' : '#ef4444 0%, #dc2626 100%'}); padding: 32px 24px; text-align: center;">
              ${appLogo ? `<img src="${appLogo}" alt="Logo" style="width: 56px; height: 56px; object-fit: contain; margin-bottom: 12px; background-color: white; padding: 6px; border-radius: 14px;" />` : ''}
              <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: 800;">SIMAGANG</h1>
              <p style="color: #ffffff; margin: 6px 0 0 0; font-size: 14px; opacity: 0.95;">Permohonan Pindah Divisi</p>
            </div>
            
            <div style="padding: 36px 32px;">
              <p style="color: #374151; font-size: 16px; line-height: 1.6; margin: 0 0 16px 0;">Halo <strong>${safeNama}</strong>,</p>
              <p style="color: #4b5563; font-size: 15px; line-height: 1.6; margin: 0 0 20px 0;">
                Permohonan perpindahan divisi Anda di <strong>${safeDinas}</strong> telah <span style="font-weight: 800; color: ${isApproved ? '#059669' : '#dc2626'};">${params.status}</span>.
              </p>

              <div style="background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 12px; padding: 18px; margin-bottom: 24px; font-size: 14px;">
                <div style="margin-bottom: 8px;"><span style="color: #6b7280;">Divisi Semula:</span> <strong>${safeAsal}</strong></div>
                <div style="margin-bottom: 8px;"><span style="color: #6b7280;">Divisi Tujuan:</span> <strong>${safeTujuan}</strong></div>
                <div><span style="color: #6b7280;">Status:</span> <strong style="color: ${isApproved ? '#059669' : '#dc2626'};">${params.status}</strong></div>
              </div>

              ${safeCatatan ? `
              <div style="background-color: #fffbeb; border-left: 4px solid #f59e0b; padding: 16px; margin-bottom: 24px; border-radius: 4px;">
                <p style="margin: 0; color: #92400e; font-size: 14px;"><strong>Catatan Instansi:</strong><br/>${safeCatatan}</p>
              </div>
              ` : ''}

              <div style="text-align: center; margin: 32px 0;">
                <a href="${baseUrl}/mahasiswa/pendaftaran" style="background-color: #10b981; color: #ffffff; padding: 14px 32px; text-decoration: none; border-radius: 10px; font-weight: 600; font-size: 15px; display: inline-block;">
                  Lihat Dashboard
                </a>
              </div>
            </div>
          </div>
        </div>
      </body>
      </html>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log("Permohonan pindah email sent: %s", info.messageId);
    return { success: true };
  } catch (error) {
    console.error("Error sending permohonan pindah email:", error);
    return { success: false, error: "Gagal mengirim email permohonan pindah" };
  }
}

/** Email Reset Kata Sandi Akun */
export async function sendPasswordResetEmail(email: string, token: string) {
  const { transporter, senderName, smtpUser, appLogo, baseUrl, config } = await getMailerConfig();
  const theme = getMailTheme(config?.mailTheme);

  const resetUrl = `${baseUrl}/reset-password?token=${token}`;
  const resetMessage = config?.mailResetPasswordMessage
    ? escapeHtml(config.mailResetPasswordMessage).replace(/\n/g, "<br/>")
    : "Kami menerima permintaan untuk mereset kata sandi akun SIMAGANG Anda. Klik tombol di bawah ini untuk membuat kata sandi baru:";

  const mailOptions = {
    from: `"${senderName}" <${smtpUser}>`,
    to: email,
    subject: "[SIMAGANG] Permintaan Reset Kata Sandi Akun Anda",
    html: `
      <!DOCTYPE html>
      <html lang="id">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f3f4f6;">
        <div style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
          <div style="background-color: #ffffff; border-radius: 16px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); overflow: hidden;">
            <div style="background: ${theme.gradient}; padding: 32px 24px; text-align: center;">
              ${appLogo ? `<img src="${appLogo}" alt="Logo" style="width: 56px; height: 56px; object-fit: contain; margin-bottom: 12px; background-color: white; padding: 6px; border-radius: 14px;" />` : ''}
              <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: 800;">SIMAGANG</h1>
              <p style="color: ${theme.subtextColor}; margin: 6px 0 0 0; font-size: 14px;">Atur Ulang Kata Sandi Akun</p>
            </div>
            
            <div style="padding: 36px 32px;">
              <h2 style="color: #111827; font-size: 19px; font-weight: 700; margin: 0 0 16px 0;">Reset Kata Sandi Anda</h2>
              <p style="color: #4b5563; font-size: 15px; line-height: 1.6; margin: 0 0 20px 0;">
                ${resetMessage}
              </p>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="${resetUrl}" style="background-color: ${theme.primary}; color: #ffffff; padding: 14px 32px; text-decoration: none; border-radius: 10px; font-weight: 600; font-size: 16px; display: inline-block; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.2);">
                  Reset Kata Sandi Sekarang
                </a>
              </div>

              <div style="background-color: #f9fafb; border-radius: 8px; padding: 14px; margin-top: 24px; border: 1px solid #e5e7eb;">
                <p style="color: #6b7280; font-size: 12px; line-height: 1.5; margin: 0;">
                  Tautan ini hanya berlaku selama <strong>1 jam</strong>. Jika tombol di atas tidak berfungsi, salin dan buka tautan berikut:<br/>
                  <a href="${resetUrl}" style="color: ${theme.primary}; word-break: break-all; display: block; margin-top: 6px;">${resetUrl}</a>
                </p>
              </div>

              <p style="color: #9ca3af; font-size: 12px; line-height: 1.5; margin-top: 24px; margin-bottom: 0;">
                Jika Anda tidak pernah meminta reset kata sandi ini, abaikan email ini. Akun Anda tetap aman.
              </p>
            </div>
          </div>
          
          <div style="text-align: center; color: #9ca3af; font-size: 12px; padding: 20px 0;">
            &copy; ${new Date().getFullYear()} ${senderName}. Hak Cipta Dilindungi.
          </div>
        </div>
      </body>
      </html>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log("Password reset email sent: %s", info.messageId);
    return { success: true };
  } catch (error) {
    console.error("Error sending password reset email:", error);
    return { success: false, error: "Gagal mengirim email reset kata sandi" };
  }
}
