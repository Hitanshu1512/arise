import Link from "next/link";
import type { ReactNode } from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { APP_NAME } from "@/lib/brand";
import { BrandMark } from "@/components/nav/BrandMark";
import { buttonClass } from "@/components/ui/button";

// Articles are public: readable with or without an account.
export default async function ArticlesLayout({ children }: { children: ReactNode }) {
  const session = await getServerSession(authOptions);
  return (
    <div className="min-h-screen text-mist-100">
      <div aria-hidden="true" className="app-bg" />
      <header className="glass sticky top-0 z-20 rounded-none border-x-0 border-t-0">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <Link href={session ? "/dashboard" : "/"} className="flex items-center gap-2.5 font-display text-display-md tracking-wide">
            <BrandMark size={28} />
            {APP_NAME}
          </Link>
          {session ? (
            <Link href="/dashboard" className={buttonClass("secondary", "sm")}>
              Back to the app
            </Link>
          ) : (
            <Link href="/signup" className={buttonClass("primary", "sm")}>
              Create your character
            </Link>
          )}
        </div>
      </header>
      <main className="page-in mx-auto max-w-5xl px-6 py-10">{children}</main>
    </div>
  );
}
