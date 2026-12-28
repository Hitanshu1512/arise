import Link from "next/link";
import type { ReactNode } from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { APP_NAME } from "@/lib/brand";

// Articles are public: readable with or without an account.
export default async function ArticlesLayout({ children }: { children: ReactNode }) {
  const session = await getServerSession(authOptions);
  return (
    <div className="min-h-screen bg-void-950 text-mist-100">
      <header className="border-b border-void-700">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-5">
          <Link href={session ? "/dashboard" : "/"} className="font-display text-display-md tracking-wide">
            {APP_NAME}
          </Link>
          {session ? (
            <Link href="/dashboard" className="font-body text-body-sm text-mist-400 hover:text-mist-100">
              Back to the app
            </Link>
          ) : (
            <Link href="/signup" className="rounded-button bg-gold-500 px-4 py-2 font-body text-body-sm font-semibold text-void-950">
              Create your character
            </Link>
          )}
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-6 py-10">{children}</main>
    </div>
  );
}
