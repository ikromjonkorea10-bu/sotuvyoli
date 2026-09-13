import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        nevo: {
          blue: "rgb(var(--nevo-blue) / <alpha-value>)",
          navy: "rgb(var(--nevo-navy) / <alpha-value>)",
        },
        bg: "rgb(var(--background) / <alpha-value>)",
        surface: "rgb(var(--surface) / <alpha-value>)",
        line: "rgb(var(--border) / <alpha-value>)",
        ink: "rgb(var(--ink) / <alpha-value>)",
        muted: "rgb(var(--muted) / <alpha-value>)",
        tintbg: "rgb(var(--tint) / <alpha-value>)",
      },
      fontFamily: { sans: ["var(--font-sans)", "system-ui", "sans-serif"] },
      borderRadius: { xl2: "18px" },
      boxShadow: {
        card: "0 1px 2px rgba(16,24,40,.04), 0 1px 3px rgba(16,24,40,.06)",
        lift: "0 8px 24px rgba(16,24,40,.10)",
        sheet: "0 -12px 40px rgba(16,24,40,.18)",
      },
      maxWidth: { shell: "1200px" },
    },
  },
  plugins: [],
};
export default config;
