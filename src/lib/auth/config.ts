import { PrismaAdapter } from "@next-auth/prisma-adapter";
import GoogleProvider from "next-auth/providers/google";
import DiscordProvider from "next-auth/providers/discord";
import EmailProvider from "next-auth/providers/email";
import { prisma } from "@/lib/db/prisma";
import type { NextAuthOptions } from "next-auth";

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
    }),
    DiscordProvider({
      clientId: process.env.DISCORD_CLIENT_ID ?? "",
      clientSecret: process.env.DISCORD_CLIENT_SECRET ?? "",
    }),
    EmailProvider({
      server: process.env.EMAIL_SERVER ?? "",
      from: process.env.EMAIL_FROM ?? "Hoppin <noreply@hoppin.com>",
    }),
  ],
  session: { strategy: "database" },
  pages: {
    signIn: "/auth/signin",
  },
  callbacks: {
    async session({ session, user }) {
      if (session.user) {
        session.user.id = user.id;
        session.user.role = (user as any).role;
        session.user.username = (user as any).username;
      }
      return session;
    },
  },
  events: {
    async createUser({ user }) {
      // Generate a default username from email
      if (user.email && !(user as any).username) {
        const base = user.email.split("@")[0].replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 20);
        let username = base;
        let suffix = 1;
        while (await prisma.user.findUnique({ where: { username } })) {
          username = `${base}${suffix}`;
          suffix++;
        }
        await prisma.user.update({
          where: { id: user.id },
          data: { username, displayName: user.name ?? username },
        });
      }
    },
  },
};
