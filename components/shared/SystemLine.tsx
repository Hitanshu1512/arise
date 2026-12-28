import type { SystemMessage } from "@/lib/system-messages";

// One "system message": a small monospace kicker over a short line.
export function SystemLine({ message, align = "left" }: { message: SystemMessage; align?: "left" | "center" }) {
  return (
    <div className={align === "center" ? "text-center" : ""} data-testid="system-line">
      <p className={`flex items-center gap-2 font-data text-caption uppercase tracking-[0.2em] text-ion-500 ${align === "center" ? "justify-center" : ""}`}>
        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-ion-500 shadow-[0_0_8px_2px_rgba(124,92,255,0.7)]" />
        {message.kicker}
      </p>
      <p className="mt-0.5 font-body text-body-md text-mist-100">{message.line}</p>
    </div>
  );
}
