import type { Config } from "tailwindcss";

// Design tokens sourced from the ARISE design system doc (§1-3).
// Keep this file as the single source of truth for theme values —
// components should reference these tokens, not arbitrary hex/px values.
const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        void: {
          950: "#0A0E1A",
          900: "#12172A",
          800: "#1A2038",
          700: "#262D48",
        },
        mist: {
          100: "#F1F3F8",
          400: "#8E96B0",
          600: "#5B6280",
        },
        gold: {
          500: "#E8B04B",
        },
        ion: {
          500: "#7C5CFF",
        },
        verdant: {
          500: "#4ADE80",
        },
        crimson: {
          500: "#FB5B5B",
        },
        rank: {
          e: "#6B7280",
          d: "#4ADE80",
          c: "#38BDF8",
          b: "#7C5CFF",
          a: "#E8B04B",
          s: "#FB3D71",
        },
      },
      fontFamily: {
        display: ["var(--font-chakra)", "sans-serif"],
        body: ["var(--font-inter)", "sans-serif"],
        data: ["var(--font-mono)", "monospace"],
      },
      fontSize: {
        "display-xl": ["3.5rem", { lineHeight: "1.05" }],
        "display-lg": ["2.5rem", { lineHeight: "1.1" }],
        "display-md": ["1.75rem", { lineHeight: "1.2" }],
        "data-lg": ["2rem", { lineHeight: "1" }],
        "data-md": ["1.25rem", { lineHeight: "1" }],
        caption: ["0.75rem", { lineHeight: "1.3" }],
      },
      spacing: {
        "1": "4px",
        "2": "8px",
        "3": "12px",
        "4": "16px",
        "6": "24px",
        "8": "32px",
        "12": "48px",
        "16": "64px",
      },
      borderRadius: {
        card: "12px",
        button: "8px",
      },
    },
  },
  plugins: [],
};

export default config;
