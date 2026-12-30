import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { checkRateLimit } from "@/lib/rate-limit";
export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const emailKey = credentials.email.trim().toLowerCase();
        if (!checkRateLimit(`login:${emailKey}`, 10, 10 * 60_000).allowed) {
          return null;
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        });

        if (!user) return null;

        const isPasswordValid = await bcrypt.compare(
          credentials.password,
          user.password
        );

        if (!isPasswordValid) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.namaLengkap,
          role: user.role,
          dinasId: user.dinasId,
          image: user.fotoProfile,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.dinasId = user.dinasId;
        token.name = user.name;
        token.email = user.email;
        token.picture = user.image;
      }

      if (trigger === "update" && token.id) {
        // Fetch latest user data from DB
        const latestUser = await prisma.user.findUnique({
          where: { id: token.id as string },
        });
        if (latestUser) {
          token.name = latestUser.namaLengkap;
          token.email = latestUser.email;
          token.role = latestUser.role;
          token.dinasId = latestUser.dinasId;
          token.picture = latestUser.fotoProfile;
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string;
        session.user.name = token.name as string;
        session.user.email = token.email as string;
        session.user.role = token.role as "SUPER_ADMIN" | "ADMIN_DINAS" | "MAHASISWA";
        session.user.dinasId = token.dinasId as string | null;
        session.user.image = token.picture as string | null;
      }
      return session;
    },
  },
};
