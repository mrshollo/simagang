"use server";

import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { randomBytes } from "crypto";
import { sendVerificationEmail, sendPasswordResetEmail } from "@/lib/mail";

import { getSystemConfig } from "@/app/actions/settings";

export async function registerMahasiswa(formData: FormData) {
  const config = await getSystemConfig();
  if (!config.isRegistrationOpen) {
    return { error: "Pendaftaran saat ini sedang ditutup." };
  }

  const namaLengkap = formData.get("namaLengkap") as string;
  const email = formData.get("email") as string;
  const noTelp = formData.get("noTelp") as string;
  const password = formData.get("password") as string;
  const confirmPassword = formData.get("confirmPassword") as string;

  if (!namaLengkap || !email || !noTelp || !password || !confirmPassword) {
    return { error: "Semua field harus diisi." };
  }

  if (password !== confirmPassword) {
    return { error: "Password dan konfirmasi password tidak cocok." };
  }

  try {
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email },
          { noTelp }
        ]
      },
    });

    if (existingUser) {
      if (existingUser.email === email) {
        return { error: "Email sudah terdaftar." };
      }
      if (existingUser.noTelp === noTelp) {
        return { error: "Nomor WhatsApp sudah terdaftar oleh akun lain." };
      }
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const verificationToken = randomBytes(32).toString("hex");
    const expires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    // Create user and token in a transaction
    await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          namaLengkap,
          email,
          noTelp,
          password: hashedPassword,
          role: "MAHASISWA",
          isVerified: false,
        },
      });

      await tx.verificationToken.create({
        data: {
          email: user.email,
          token: verificationToken,
          expires,
        },
      });
    });

    // Send email asynchronously so we don't block the UI too long
    const emailRes = await sendVerificationEmail(email, verificationToken);
    if (!emailRes.success) {
      return { 
        success: true, 
        warning: "Akun berhasil dibuat tetapi gagal mengirim email verifikasi. Silakan hubungi admin." 
      };
    }

    return { success: true };
  } catch (error) {
    console.error("Registration error:", error);
    return { error: "Terjadi kesalahan saat mendaftar. Coba lagi nanti." };
  }
}

export async function resendVerificationEmailAction(email: string) {
  if (!email) return { error: "Email diperlukan." };

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return { error: "Akun tidak ditemukan." };
    }
    if (user.isVerified) {
      return { error: "Akun ini sudah diverifikasi." };
    }

    const verificationToken = randomBytes(32).toString("hex");
    const expires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    // Delete existing tokens for this email
    await prisma.verificationToken.deleteMany({
      where: { email }
    });

    // Create new token
    await prisma.verificationToken.create({
      data: {
        email,
        token: verificationToken,
        expires,
      }
    });

    const emailRes = await sendVerificationEmail(email, verificationToken);
    if (!emailRes.success) {
      return { error: "Gagal mengirim email. Silakan coba lagi nanti." };
    }

    return { success: true };
  } catch (error) {
    console.error("Resend verification error:", error);
    return { error: "Terjadi kesalahan pada server." };
  }
}

export async function requestPasswordResetAction(email: string) {
  if (!email || !email.trim()) {
    return { error: "Alamat email wajib diisi." };
  }

  const cleanEmail = email.trim().toLowerCase();

  try {
    const user = await prisma.user.findUnique({
      where: { email: cleanEmail },
    });

    if (!user) {
      return { error: "Email tidak terdaftar di sistem SIMAGANG." };
    }

    const resetToken = randomBytes(32).toString("hex");
    const expires = new Date(Date.now() + 60 * 60 * 1000); // 1 jam

    // Hapus token reset sebelumnya jika ada
    await prisma.passwordResetToken.deleteMany({
      where: { email: cleanEmail },
    });

    // Simpan token baru
    await prisma.passwordResetToken.create({
      data: {
        email: cleanEmail,
        token: resetToken,
        expires,
      },
    });

    const mailRes = await sendPasswordResetEmail(cleanEmail, resetToken);
    if (!mailRes.success) {
      return { error: "Gagal mengirim email reset kata sandi. Periksa konfigurasi email atau coba lagi nanti." };
    }

    return { success: true };
  } catch (error) {
    console.error("Password reset request error:", error);
    return { error: "Terjadi kesalahan saat memproses permintaan reset kata sandi." };
  }
}

export async function resetPasswordAction(data: {
  token: string;
  newPassword: string;
  confirmPassword: string;
}) {
  const { token, newPassword, confirmPassword } = data;

  if (!token) {
    return { error: "Token reset kata sandi tidak ditemukan atau tidak valid." };
  }

  if (!newPassword || newPassword.length < 6) {
    return { error: "Kata sandi minimal harus 6 karakter." };
  }

  if (newPassword !== confirmPassword) {
    return { error: "Konfirmasi kata sandi tidak cocok." };
  }

  try {
    const resetRecord = await prisma.passwordResetToken.findUnique({
      where: { token },
    });

    if (!resetRecord) {
      return { error: "Tautan reset kata sandi tidak valid atau sudah pernah digunakan." };
    }

    if (new Date() > resetRecord.expires) {
      // Hapus token yang sudah kadaluarsa
      await prisma.passwordResetToken.delete({ where: { token } }).catch(() => {});
      return { error: "Tautan reset kata sandi telah kadaluarsa. Silakan ajukan reset kata sandi baru." };
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await prisma.$transaction([
      prisma.user.update({
        where: { email: resetRecord.email },
        data: { password: hashedPassword },
      }),
      prisma.passwordResetToken.deleteMany({
        where: { email: resetRecord.email },
      }),
    ]);

    return { success: true };
  } catch (error) {
    console.error("Reset password error:", error);
    return { error: "Gagal memperbarui kata sandi. Silakan coba lagi." };
  }
}
