import "@/lib/site"; // normalises AUTH_URL / NEXTAUTH_URL before Auth.js reads them
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import type { UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/auth/password";
import { loginSchema } from "@/lib/validation";
import { clientIpFrom } from "@/lib/client-ip";
import { loginBlocked, recordFailedLogin } from "@/lib/auth/login-limit";

// Compared against when the email has no account, so a wrong email takes as long as a wrong password
// (otherwise the response time tells an attacker which emails are registered).
const DUMMY_HASH = "$2a$12$k10LgSJ4EYMjPOVp2IMmyOTQ8qESzQsNriqhb3ce292VzOtPnPlDO";
// How often a signed-in session re-reads the user's role and active flag from the database, so a
// removed staff member or a deactivated account loses access within minutes instead of 30 days.
const RECHECK_MS = 5 * 60 * 1000;

const maxAgeDays = Number(process.env.AUTH_SESSION_MAX_AGE_DAYS || 30);

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt", maxAge: maxAgeDays * 24 * 60 * 60 },
  pages: { signIn: "/login" },
  trustHost: true,
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(raw, request) {
        const parsed = loginSchema.safeParse(raw);
        if (!parsed.success) return null;
        const { email, password } = parsed.data;

        // Brute-force guard. It lives here, not only in the login form's action, because bots can post
        // straight to /api/auth/callback/credentials and skip the form.
        const ip = clientIpFrom(request.headers);
        if (loginBlocked(ip, email)) return null;

        const user = await prisma.user.findUnique({ where: { email } });
        const ok = await verifyPassword(password, user?.passwordHash ?? DUMMY_HASH);
        if (!user || !user.passwordHash || !user.isActive || !ok) {
          recordFailedLogin(ip, email);
          return null;
        }

        // Block login until the email is verified (issues-doc requirement).
        // The login action surfaces a specific "verify your email" message.
        if (!user.emailVerified) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id as string;
        token.role = (user as { role: UserRole }).role;
        token.checkedAt = Date.now();
        return token;
      }
      if (token.id && Date.now() - (token.checkedAt ?? 0) > RECHECK_MS) {
        const fresh = await prisma.user.findUnique({ where: { id: token.id }, select: { role: true, isActive: true } });
        if (!fresh || !fresh.isActive) return null; // account deleted or deactivated: signed out
        token.role = fresh.role;
        token.checkedAt = Date.now();
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as UserRole;
      }
      return session;
    },
  },
});
