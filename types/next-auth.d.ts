import type { DefaultSession } from "next-auth";

// Extends NextAuth's default session type with the id field we attach in
// the jwt/session callbacks (lib/auth.ts) — removes the need for `as`
// casts scattered across every route/page that reads session.user.id.
declare module "next-auth" {
  interface Session {
    user: {
      id: string;
    } & DefaultSession["user"];
  }
}
