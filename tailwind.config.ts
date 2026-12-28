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
          DEFAULT: "#14594A",
          deep: "#0F4539",
          soft: "#1E6F5D",
        },
        ivory: "#FBF6E9",
        linen: "#F3E9CF",
        paper: "#FFFDF6",
        gold: "#EAA92F",
        terracotta: {
          DEFAULT: "#A44832",
          dark: "#893A27",
        },
        brass: "#B48324",
        charcoal: "#2B251F",
        subdued: "#6A6055",
        hairline: "#DDCFA9",
      },
      fontFamily: {
        serif: ["var(--font-bricolage)", "system-ui", "sans-serif"],
        display: ["var(--font-bricolage)", "system-ui", "sans-serif"],
        sans: ["var(--font-instrument-sans)", "system-ui", "sans-serif"],
        devanagari: [
          "var(--font-noto-devanagari)",
          "var(--font-instrument-sans)",
          "sans-serif",
        ],
      },
      borderRadius: {
        sm: "8px",
        DEFAULT: "12px",
        md: "16px",
        lg: "24px",
      },
      maxWidth: {
        editorial: "1240px",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
