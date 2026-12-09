import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { compare } from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { consumeRateLimitKey, enforceRateLimit } from "@/lib/rate-limit";

const credentialsSchema = z.object({
  portal: z.enum(["admin", "member"]),
  email: z.string().email().max(254).transform((value) => value.toLowerCase()),
  password: z.string().min(1).max(200),
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  pages: { signIn: "/signin" },
  providers: [
    Credentials({
      credentials: {
        portal: { label: "Portal", type: "text" },
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(rawCredentials, request) {
        const parsed = credentialsSchema.safeParse(rawCredentials);
        if (!parsed.success) return null;
        const loginType = parsed.data.portal === "member" ? "member-login" : "admin-login";
        if (await enforceRateLimit(request, loginType, 30, 15 * 60 * 1000)) return null;
        const retryAfter = await consumeRateLimitKey(`${loginType}:${parsed.data.email}`, 8, 15 * 60 * 1000);
        if (retryAfter !== null) return null;
        if (parsed.data.portal === "member" && new TextEncoder().encode(parsed.data.password).length > 72) {
          return null;
        }

        const user = await prisma.user.findUnique({
          where: { email: parsed.data.email },
          select: { id: true, name: true, email: true, passwordHash: true, role: true },
        });
        if (
          !user ||
          (parsed.data.portal === "member" ? user.role !== "MEMBER" : user.role === "MEMBER") ||
          !(await compare(parsed.data.password, user.passwordHash))
        ) return null;

        return { id: user.id, name: user.name, email: user.email, role: user.role };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) token.role = user.role;
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub ?? "";
        session.user.role =
          token.role === "ADMIN" || token.role === "EDITOR" || token.role === "MEMBER"
            ? token.role
            : "EDITOR";
      }
      return session;
    },
  },
});
