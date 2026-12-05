import type { Config } from "tailwindcss";
import typography from "@tailwindcss/typography";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
      },
      colors: {
        paper: {
          DEFAULT: "#FAFAF9",
          card: "#FFFFFF",
          muted: "#F4F4F5",
        },
        ink: {
          DEFAULT: "#18181B",
          muted: "#52525B",
          subtle: "#71717A",
        },
        accent: {
          DEFAULT: "#1A8917",
          hover: "#156D12",
        },
      },
    },
  },
  plugins: [typography],
};

export default config;
