"use client";

import { useEffect } from "react";

// Registers /sw.js in production builds only, so local development never
// serves stale cached files.
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Installability is a nice-to-have; the app works the same without it.
    });
  }, []);
  return null;
}
