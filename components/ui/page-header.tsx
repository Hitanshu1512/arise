import type { ReactNode } from "react";

interface PageHeaderProps {
  title: ReactNode;
  /** One plain line under the title saying what the page is for. */
  subtitle?: ReactNode;
  /** Buttons or links on the right. */
  actions?: ReactNode;
  /** Small coloured mark beside the title (an icon). */
  icon?: ReactNode;
}

// The same header on every signed-in page: big display title with the
// landing page's sheen, a short subtitle, and actions on the right.
export function PageHeader({ title, subtitle, actions, icon }: PageHeaderProps) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="flex min-w-0 items-center gap-4">
        {icon && (
          <span aria-hidden="true" className="glass hidden h-12 w-12 shrink-0 items-center justify-center rounded-card text-ion-500 sm:flex">
            {icon}
          </span>
        )}
        <div className="min-w-0">
          <h1 className="text-sheen font-display text-[2rem] font-semibold leading-tight [text-wrap:balance] md:text-display-lg">{title}</h1>
          {subtitle && <p className="mt-1 max-w-[60ch] font-body text-body-sm text-mist-400 md:text-base">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}
