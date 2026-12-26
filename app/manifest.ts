import type { MetadataRoute } from "next";

// Makes the site installable as a home-screen app ("Add to Home Screen").
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ARISE",
    short_name: "ARISE",
    description: "Your fitness progression system.",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#0A0E1A",
    theme_color: "#0A0E1A",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
