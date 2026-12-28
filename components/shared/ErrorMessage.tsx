interface ErrorMessageProps {
  message: string;
}

// Thin crimson left-border treatment per design doc §18 — never a full-bleed
// red banner, which reads as alarming for what's usually a transient error.
export function ErrorMessage({ message }: ErrorMessageProps) {
  return (
    <div role="alert" className="rounded-button border border-crimson-500/30 border-l-2 border-l-crimson-500 bg-crimson-500/[0.07] px-4 py-3">
      <p className="font-body text-body-sm text-mist-100">{message}</p>
    </div>
  );
}
