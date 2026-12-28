import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/features/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: "#173F35",
          deep: "#172D27",
          soft: "#235347",
        },
        ivory: "#F8F6EF",
        linen: "#EEE9DE",
        terracotta: {
          DEFAULT: "#A44832",
          dark: "#893A27",
        },
        brass: "#A17A48",
        charcoal: "#202924",
        subdued: "#626D64",
        hairline: "#DCDDD3",
      },
      fontFamily: {
        serif: ["var(--font-instrument-serif)", "Georgia", "serif"],
        sans: ["var(--font-manrope)", "system-ui", "sans-serif"],
        devanagari: [
          "var(--font-noto-devanagari)",
          "var(--font-manrope)",
          "sans-serif",
        ],
      },
      borderRadius: {
        sm: "6px",
        DEFAULT: "8px",
        md: "10px",
        lg: "12px",
      },
      maxWidth: {
        editorial: "1440px",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
