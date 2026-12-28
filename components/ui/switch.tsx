"use client";

import { cn } from "@/lib/utils";

interface SwitchProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  disabled?: boolean;
}

// On/off switch: green track with a glow when on.
export function Switch({ checked, onChange, label, disabled }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative h-6 w-11 shrink-0 rounded-full border transition-[background-color,border-color,box-shadow] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ion-500 disabled:opacity-60",
        checked ? "border-verdant-500 bg-verdant-500/30 shadow-[0_0_14px_-3px_rgba(74,222,128,0.7)]" : "border-white/10 bg-void-950"
      )}
    >
      <span
        aria-hidden="true"
        className={cn("absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full transition-[left]", checked ? "bg-verdant-500" : "bg-mist-400")}
        style={{ left: checked ? "calc(100% - 1.25rem)" : "0.25rem" }}
      />
    </button>
  );
}

/** A settings row: label and note on the left, a control on the right. */
export function SettingRow({ label, note, children }: { label: string; note?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-white/[0.06] py-4 last:border-b-0">
      <div className="flex min-w-0 flex-col">
        <span className="font-body text-body-md text-mist-100">{label}</span>
        {note && <span className="font-body text-caption text-mist-400">{note}</span>}
      </div>
      {children}
    </div>
  );
}
