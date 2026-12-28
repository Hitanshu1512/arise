"use client";

import { APP_NAME } from "@/lib/brand";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { NAV_ITEMS } from "./nav-items";
import { RankBadge } from "@/components/ascension/RankBadge";

interface SidebarProps {
  level: number;
  currentXP: number;
  xpToNextLevel: number;
}

// Desktop-only left sidebar, 240px, per design doc §13. Hidden below md —
// MobileNav takes over navigation on small screens.
export function Sidebar({ level, currentXP, xpToNextLevel }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="hidden md:flex md:w-60 md:flex-col md:border-r md:border-void-700 md:bg-void-900 md:p-4">
      <div className="mb-8 flex items-center gap-3 px-2">
        <RankBadge level={level} currentXP={currentXP} xpToNextLevel={xpToNextLevel} />
        <span className="font-display text-display-md text-mist-100">{APP_NAME}</span>
      </div>
      <nav className="flex flex-col gap-1">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname?.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-button px-3 py-2 font-body text-sm font-medium transition-colors",
                isActive
                  ? "border-l-2 border-gold-500 bg-void-800 text-mist-100"
                  : "border-l-2 border-transparent text-mist-400 hover:text-mist-100"
              )}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
