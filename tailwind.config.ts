import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: "#0C5CAB", dark: "#0a4a8a" },
        success: "#10b981",
        warning: "#f59e0b",
        danger: "#ef4444",
        surface: {
          DEFAULT: "#09090b",
          raised: "#101014",
          panel: "#141418",
        },
        line: "#26262c",
        text: {
          DEFAULT: "#fafafa",
          muted: "#a1a1aa",
          faint: "#71717a",
        },
      },
      fontFamily: {
        sans: ["var(--font-plex)", "IBM Plex Sans", "system-ui", "sans-serif"],
      },
      borderRadius: {
        sm: "4px",
        md: "8px",
      },
      boxShadow: {
        panel: "0 1px 2px rgba(0,0,0,0.4), 0 8px 24px rgba(0,0,0,0.25)",
      },
    },
  },
  plugins: [],
};

export default config;
