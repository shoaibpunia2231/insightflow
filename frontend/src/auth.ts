import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";

import { SignJWT } from "jose";
import { db } from "@/lib/prisma";
import { authConfig } from "./auth.config";

export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,
  adapter: PrismaAdapter(db),
  session: { strategy: "jwt" }, // Required when using Credentials provider
  providers: [
    ...authConfig.providers,
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const user = await db.user.findUnique({
          where: { email: credentials.email as string },
        });

        if (!user || !user.hashedPassword) {
          return null;
        }

        const isValid = await bcrypt.compare(
          credentials.password as string,
          user.hashedPassword
        );

        if (!isValid) {
          return null;
        }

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
    ...authConfig.callbacks,
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role || "USER";
        token.id = user.id;

        // Generate backend token using shared secret
        const secret = new TextEncoder().encode(
          process.env.AUTH_SECRET || "insightflow-super-secret-key-at-least-32-chars-long-12345"
        );
        const backendToken = await new SignJWT({
          sub: user.id,
          email: user.email,
          role: ((user as any).role || "USER").toLowerCase(), // FastAPI expects lower-case (e.g. "user" or "admin")
        })
          .setProtectedHeader({ alg: "HS256" })
          .setExpirationTime("2h")
          .sign(secret);
          
        token.backendToken = backendToken;
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        (session.user as any).role = token.role;
        (session.user as any).id = token.id;
        (session as any).backendToken = token.backendToken;
      }
      return session;
    },
  },
});
export default auth;
