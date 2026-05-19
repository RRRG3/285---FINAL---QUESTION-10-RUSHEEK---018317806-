import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        auction: {
          navy: "#08111f",
          panel: "#101b2d",
          line: "rgba(255,255,255,0.12)",
          gold: "#ffcc4d",
          blue: "#29a7ff",
          pink: "#ff3fa4",
          mint: "#28f2a6",
          danger: "#ff6b4a"
        }
      },
      boxShadow: {
        glow: "0 0 32px rgba(41,167,255,0.22)",
        bid: "0 0 36px rgba(40,242,166,0.35)",
        pass: "0 0 34px rgba(255,107,74,0.28)"
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "Inter", "sans-serif"]
      },
      keyframes: {
        "pulse-ring": {
          "0%": { transform: "scale(0.92)", opacity: "0.7" },
          "100%": { transform: "scale(1.08)", opacity: "0" }
        }
      },
      animation: {
        "pulse-ring": "pulse-ring 1.4s ease-out infinite"
      }
    }
  },
  plugins: []
};

export default config;
