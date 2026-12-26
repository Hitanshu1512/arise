"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { MOBILE_NAV_ITEMS } from "./nav-items";

// Bottom tab bar, 5 items max, per design doc §15. Visible only below md.
export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-10 flex border-t border-void-700 bg-void-900 md:hidden">
      {MOBILE_NAV_ITEMS.map((item) => {
        const isActive = pathname?.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex min-w-0 flex-1 basis-0 flex-col items-center gap-1 truncate border-t-2 px-0.5 py-3 text-center font-body text-[11px] leading-4",
              isActive ? "border-gold-500 text-gold-500" : "border-transparent text-mist-400"
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
