import crypto from "node:crypto";

const PREFIX = "enc:v1:";

function getKey(): Buffer | null {
  const raw = process.env.SECRET_ENCRYPTION_KEY || "";
  if (!raw.trim()) return null;
  return crypto.createHash("sha256").update(raw.trim()).digest();
}

export function isEncryptedSecret(value: string): boolean {
  return String(value || "").startsWith(PREFIX);
}

export function encryptSecret(plain: string): string {
  const key = getKey();
  if (!key || !plain || isEncryptedSecret(plain)) return plain;
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${PREFIX}${iv.toString("base64")}:${tag.toString("base64")}:${encrypted.toString("base64")}`;
}

export function decryptSecret(value: string): string {
  if (!value || !isEncryptedSecret(value)) return value;
  const key = getKey();
  if (!key) {
    throw new Error("SECRET_ENCRYPTION_KEY diperlukan untuk membaca secret terenkripsi.");
  }
  const body = value.slice(PREFIX.length);
  const [ivB64, tagB64, dataB64] = body.split(":");
  if (!ivB64 || !tagB64 || !dataB64) {
    throw new Error("Format secret terenkripsi tidak valid.");
  }
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, Buffer.from(ivB64, "base64"));
  decipher.setAuthTag(Buffer.from(tagB64, "base64"));
  const dec = Buffer.concat([decipher.update(Buffer.from(dataB64, "base64")), decipher.final()]);
  return dec.toString("utf8");
}

export function isUnsafeSmtpHost(rawHost: string): boolean {
  const h = String(rawHost || "").trim().toLowerCase().replace(/^\[|\]$/g, "");
  if (!h) return false;
  if (h === "localhost" || h === "127.0.0.1" || h === "::1" || h === "0.0.0.0") return true;
  if (h === "169.254.169.254" || h.endsWith(".local") || h.endsWith(".internal")) return true;
  if (/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(h)) return true;
  return false;
}
