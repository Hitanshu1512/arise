"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/social", label: "Feed" },
  { href: "/social/friends", label: "Friends" },
  { href: "/social/leaderboard", label: "Leaderboard" },
  { href: "/squads", label: "Squads" },
];

export function SocialTabs() {
  const path = usePathname();
  return (
    <nav aria-label="Social" className="glass flex gap-1 overflow-x-auto rounded-card p-1">
      {TABS.map((t) => {
        const active = t.href === "/social" ? path === "/social" : path.startsWith(t.href);
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={active ? "page" : undefined}
            className={`whitespace-nowrap rounded-button px-4 py-2 font-body text-body-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ion-500 ${
              active ? "bg-ion-500/20 text-mist-100 shadow-[inset_0_0_0_1px_rgba(124,92,255,0.5),0_0_18px_-6px_rgba(124,92,255,0.8)]" : "text-mist-400 hover:bg-white/[0.04] hover:text-mist-100"
            }`}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
