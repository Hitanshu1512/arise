"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { MOBILE_NAV_ITEMS, isActive } from "./nav-items";

// Bottom tab bar on phones: frosted glass, icons with labels, and a glowing
// dot under the current tab. Visible only below md.
export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main"
      className="glass fixed bottom-0 left-0 right-0 z-20 flex rounded-none border-x-0 border-b-0 pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      {MOBILE_NAV_ITEMS.map((item) => {
        const active = isActive(pathname, item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative flex min-w-0 flex-1 basis-0 flex-col items-center gap-1 px-0.5 pb-2.5 pt-3 text-center font-body text-[11px] leading-4 transition-colors",
              active ? "text-gold-500" : "text-mist-400"
            )}
          >
            {active && (
              <span aria-hidden="true" className="absolute top-0 h-0.5 w-8 rounded-full bg-gold-500 shadow-[0_0_12px_2px_rgba(232,176,75,0.55)]" />
            )}
            <Icon size={21} />
            <span className="truncate">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
