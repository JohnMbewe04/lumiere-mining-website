import type { Config } from "tailwindcss";

/**
 * Design tokens for Lumiere Mining Limited.
 * Colours are derived directly from the printed Company Profile:
 *  - Petrol / deep teal .... primary brand colour (cover, banners)
 *  - Charcoal ............... industrial neutral (headers, footers)
 *  - Gold ................... high-visibility accent (contact, personnel)
 *  - Steel blue ............. secondary accent (section headings)
 * See DOCUMENTATION.md → "Design Decisions" for the full rationale.
 */
const config: Config = {
  content: [
    "./src/**/*.{ts,tsx}",
    "./content/**/*.{json,md}",
  ],
  theme: {
    extend: {
      colors: {
        petrol: {
          DEFAULT: "#0F4C5C",
          dark: "#0A3541",
          light: "#1B6E80",
        },
        charcoal: {
          DEFAULT: "#20262E",
          dark: "#141922",
          light: "#2E3742",
        },
        gold: {
          DEFAULT: "#F2C200",
          dark: "#D4A900",
        },
        steel: {
          DEFAULT: "#2F6EA5",
          dark: "#1F4E78",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "system-ui", "sans-serif"],
      },
      maxWidth: {
        content: "1200px",
      },
      boxShadow: {
        card: "0 10px 30px -12px rgba(15, 76, 92, 0.25)",
        "card-hover": "0 20px 45px -12px rgba(15, 76, 92, 0.35)",
      },
      transitionTimingFunction: {
        // Weighted ease used across hovers and reveals for a premium, physical feel.
        premium: "cubic-bezier(0.32, 0.72, 0, 1)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.6s ease-out both",
      },
    },
  },
  plugins: [],
};

export default config;
