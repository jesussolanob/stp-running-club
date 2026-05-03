import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        club: { DEFAULT: "#B8362A", deep: "#8C2419" },
        ink: "#111111",
        bone: { DEFAULT: "#F0EBE1", warm: "#E4DDCD" },
        paper: "#F7F4EC",
        graphite: "#2A2A28",
        stone: "#6B6862",
        fog: "#9A9690",
        avila: "#2F4A3A",
        azul: "#1F3A5F",
        mostaza: "#C99A2E"
      },
      fontFamily: {
        display: ["var(--font-display)", "Archivo", "system-ui", "sans-serif"],
        body: ["var(--font-body)", "Archivo", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "JetBrains Mono", "ui-monospace", "monospace"]
      },
      letterSpacing: {
        tightest: "-0.04em",
        tighter: "-0.03em",
        tight: "-0.02em",
        kicker: "0.12em",
        mono: "0.08em",
        wide6: "0.06em"
      },
      spacing: {
        "s-1": "4px",
        "s-2": "8px",
        "s-3": "12px",
        "s-4": "16px",
        "s-5": "24px",
        "s-6": "32px",
        "s-7": "48px",
        "s-8": "64px",
        "s-9": "96px"
      },
      borderRadius: {
        none: "0px"
      }
    }
  },
  plugins: []
} satisfies Config;
