import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ace: {
          primary: "#00666f",
          "primary-hover": "#00525b",
          "primary-soft": "#cbead6",
          surface: "#fff8f4",
          "surface-low": "#fbf2ec",
          "surface-mid": "#f5ece7",
          "surface-high": "#efe7e1",
          ink: "#1e1b18",
          muted: "#3f494a",
          subtle: "#6f797a",
          border: "#e9e1dc",
          accent: "#93493c",
          danger: "#ba1a1a",
        },
        gains: {
          g: "#1D8102",
          a: "#70AD47",
          i: "#FFC000",
          n: "#ED7D31",
          s: "#C00000",
        },
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["'Plus Jakarta Sans'", "Inter", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px 0 rgba(30, 27, 24, 0.04), 0 4px 12px -2px rgba(30, 27, 24, 0.06)",
      },
      borderRadius: {
        xl: "0.75rem",
        "2xl": "1rem",
      },
    },
  },
  plugins: [],
};

export default config;
