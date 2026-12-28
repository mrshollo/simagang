import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";

const f = createUploadthing();

async function requireUploadAuth(kind: "doc" | "img") {
  const session = await getServerSession(authOptions);
  if (!session || !session.user?.id) {
    throw new UploadThingError({ code: "FORBIDDEN", message: "Unauthorized" });
  }
  const rl = checkRateLimit(`upload:${kind}:${session.user.id}`, 10, 60_000);
  if (!rl.allowed) {
    throw new UploadThingError({
      code: "BAD_REQUEST",
      message: `Terlalu banyak upload. Tunggu ${rl.retryAfterSec} detik.`,
    });
  }
  return { userId: session.user.id };
}

export const ourFileRouter = {
  documentUploader: f({ pdf: { maxFileSize: "4MB", maxFileCount: 1 } })
    .middleware(async () => requireUploadAuth("doc"))
    .onUploadComplete(async ({ metadata, file }) => {
      return { uploadedBy: metadata.userId, url: file.url };
    }),
  imageUploader: f({ image: { maxFileSize: "4MB", maxFileCount: 1 } })
    .middleware(async () => requireUploadAuth("img"))
    .onUploadComplete(async ({ metadata, file }) => {
      return { uploadedBy: metadata.userId, url: file.url };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
