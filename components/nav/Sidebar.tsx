"use client";

import { APP_NAME } from "@/lib/brand";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { NAV_ITEMS, isActive } from "./nav-items";
import { BrandMark } from "./BrandMark";
import { AscensionRing } from "@/components/ascension/AscensionRing";
import { getRankForLevel } from "@/components/ascension/rank";
import { ProgressBar } from "@/components/ui/progress";
import { IconSettings } from "@/components/ui/icons";

interface SidebarProps {
  username: string;
  level: number;
  currentXP: number;
  xpToNextLevel: number;
}

// Desktop sidebar: a glass column with icon links, a glowing marker on the
// current page, and your level and XP at the bottom. Hidden below md, where
// MobileNav takes over.
export function Sidebar({ username, level, currentXP, xpToNextLevel }: SidebarProps) {
  const pathname = usePathname();
  const rank = getRankForLevel(level);

  return (
    <aside className="glass sticky top-0 hidden h-screen w-64 shrink-0 flex-col rounded-none border-y-0 border-l-0 p-4 md:flex">
      <Link href="/dashboard" className="mb-8 flex items-center gap-3 rounded-button px-2 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ion-500">
        <BrandMark size={30} />
        <span className="font-display text-display-md tracking-wide text-mist-100">{APP_NAME}</span>
      </Link>

      <nav aria-label="Main" className="flex flex-col gap-1">
        {NAV_ITEMS.map((item) => {
          const active = isActive(pathname, item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group relative flex items-center gap-3 rounded-button px-3 py-2.5 font-body text-sm font-medium transition-colors",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ion-500",
                active
                  ? "bg-gradient-to-r from-ion-500/20 to-transparent text-mist-100"
                  : "text-mist-400 hover:bg-white/[0.04] hover:text-mist-100"
              )}
            >
              {active && (
                <span aria-hidden="true" className="absolute -left-4 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-gold-500 shadow-[0_0_14px_2px_rgba(232,176,75,0.6)]" />
              )}
              <span className={cn("transition-colors", active ? "text-gold-500" : "text-mist-600 group-hover:text-ion-500")}>
                <Icon size={19} />
              </span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto flex flex-col gap-3">
        <Link
          href="/profile"
          className="glass flex items-center gap-3 rounded-card p-3 transition-colors hover:border-ion-500/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ion-500"
        >
          <AscensionRing level={level} currentXP={currentXP} xpToNextLevel={xpToNextLevel} size={44} showLabel={false} />
          <div className="min-w-0 flex-1">
            <p className="truncate font-body text-sm font-medium text-mist-100">{username}</p>
            <p className="font-data text-caption" style={{ color: rank.color }}>
              Lv {level} · {rank.name}
            </p>
            <ProgressBar value={currentXP} max={xpToNextLevel} color="#E8B04B" className="mt-1.5 h-1" label="XP to next level" />
          </div>
        </Link>
        <Link
          href="/settings"
          aria-current={pathname === "/settings" ? "page" : undefined}
          className={cn(
            "flex items-center gap-3 rounded-button px-3 py-2 font-body text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ion-500",
            pathname === "/settings" ? "text-mist-100" : "text-mist-400 hover:text-mist-100"
          )}
        >
          <IconSettings size={18} />
          Settings
        </Link>
      </div>
    </aside>
  );
}
