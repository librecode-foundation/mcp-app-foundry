import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";
import { isAdminLogin, parseAllowlist } from "@/lib/admin-allowlist";

export { isAdminLogin };
export const ADMIN_LOGINS = parseAllowlist(process.env.ADMIN_GITHUB_LOGINS);

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    GitHub({
      clientId: process.env.AUTH_GITHUB_ID,
      clientSecret: process.env.AUTH_GITHUB_SECRET,
    }),
  ],
  pages: {
    signIn: "/signin",
  },
  callbacks: {
    jwt({ token, profile }) {
      if (profile && typeof profile.login === "string") {
        token.login = profile.login;
      }
      return token;
    },
    session({ session, token }) {
      const login = typeof token.login === "string" ? token.login : null;
      session.user = {
        ...session.user,
        login,
        isAdmin: isAdminLogin(login),
      };
      return session;
    },
  },
});
