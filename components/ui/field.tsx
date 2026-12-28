"use client";

import { useId, useState, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
}

// Labelled text input with the shared focus glow. Password fields get a
// show/hide button.
export function Field({ label, hint, type = "text", className, id, ...props }: FieldProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className="font-body text-sm font-medium text-mist-400">
        {label}
      </label>
      <div className="relative">
        <input
          id={inputId}
          type={isPassword && visible ? "text" : type}
          className={cn("field w-full rounded-button px-3.5 py-2.5 font-body text-body-md text-mist-100 placeholder:text-mist-600", isPassword && "pr-16", className)}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded px-2 py-1 font-body text-caption font-medium text-mist-400 hover:text-mist-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ion-500"
            aria-label={visible ? "Hide password" : "Show password"}
          >
            {visible ? "Hide" : "Show"}
          </button>
        )}
      </div>
      {hint && <p className="font-body text-caption text-mist-600">{hint}</p>}
    </div>
  );
}
