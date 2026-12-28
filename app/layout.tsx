import { APP_NAME, APP_TAGLINE } from "@/lib/brand";
import type { Metadata, Viewport } from "next";
import { Chakra_Petch, Inter, JetBrains_Mono } from "next/font/google";
import { SessionProvider } from "@/components/shared/SessionProvider";
import { ServiceWorkerRegister } from "@/components/shared/ServiceWorkerRegister";
import { cookies } from "next/headers";
import { PointerEffects } from "@/components/fx/PointerEffects";
import { PREFS_COOKIE, parsePrefs } from "@/lib/prefs";
import "./globals.css";

// Three type roles per the design system (§2): Display / Body / Data.
const chakraPetch = Chakra_Petch({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-chakra",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: `${APP_NAME} — ${APP_TAGLINE}`,
  description: "Your fitness progression system.",
  applicationName: APP_NAME,
  appleWebApp: { capable: true, title: APP_NAME, statusBarStyle: "black" },
  icons: {
    icon: [{ url: "/favicon-32.png", sizes: "32x32", type: "image/png" }, { url: "/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#0A0E1A",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const prefs = parsePrefs(cookies().get(PREFS_COOKIE)?.value);
  return (
    <html
      lang="en"
      data-motion={prefs.motion}
      data-cursor={prefs.cursor}
      className={`${chakraPetch.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body>
        <SessionProvider>{children}</SessionProvider>
        <PointerEffects />
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
