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
    <nav aria-label="Social" className="flex gap-1 overflow-x-auto rounded-button border border-void-700 bg-void-900 p-1">
      {TABS.map((t) => {
        const active = t.href === "/social" ? path === "/social" : path.startsWith(t.href);
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={active ? "page" : undefined}
            className={`whitespace-nowrap rounded-button px-4 py-2 font-body text-body-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ion-500 ${
              active ? "bg-void-700 text-mist-100" : "text-mist-400 hover:text-mist-100"
            }`}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
