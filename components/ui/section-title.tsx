import Link from "next/link";
import type { ReactNode } from "react";

// Heading for a block on a page, with an optional icon and a link to the full list.
export function SectionTitle({ children, icon, href, linkLabel = "View all" }: { children: ReactNode; icon?: ReactNode; href?: string; linkLabel?: string }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 className="flex items-center gap-2.5 font-display text-xl text-mist-100 md:text-2xl">
        {icon && <span aria-hidden="true" className="text-ion-500">{icon}</span>}
        {children}
      </h2>
      {href && (
        <Link href={href} className="shrink-0 font-body text-body-sm text-mist-400 transition-colors hover:text-ion-500">
          {linkLabel} →
        </Link>
      )}
    </div>
  );
}
