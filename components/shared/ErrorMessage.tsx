interface ErrorMessageProps {
  message: string;
}

// Thin crimson left-border treatment per design doc §18 — never a full-bleed
// red banner, which reads as alarming for what's usually a transient error.
export function ErrorMessage({ message }: ErrorMessageProps) {
  return (
    <div className="border-l-2 border-crimson-500 bg-void-900 px-4 py-3">
      <p className="font-body text-body-sm text-mist-100">{message}</p>
    </div>
  );
}
