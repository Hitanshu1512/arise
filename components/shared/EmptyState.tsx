import type { ReactNode } from "react";

interface EmptyStateProps {
  title: string;
  description?: string;
  action?: ReactNode;
}

// Direct, instrument-panel voice per design doc §16 — status + one clear
// action, never apologetic copy like "Oops!".
export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-card border border-dashed border-white/10 bg-white/[0.02] px-6 py-10 text-center">
      <p className="font-body text-body-md font-medium text-mist-100">{title}</p>
      {description && <p className="font-body text-body-sm text-mist-400">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
