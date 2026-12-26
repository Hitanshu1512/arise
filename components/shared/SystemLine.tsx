import type { SystemMessage } from "@/lib/system-messages";

// One "system message": a small monospace kicker over a short line.
export function SystemLine({ message, align = "left" }: { message: SystemMessage; align?: "left" | "center" }) {
  return (
    <div className={align === "center" ? "text-center" : ""} data-testid="system-line">
      <p className="font-data text-caption uppercase tracking-[0.2em] text-ion-500">{message.kicker}</p>
      <p className="font-body text-body-md text-mist-100">{message.line}</p>
    </div>
  );
}
