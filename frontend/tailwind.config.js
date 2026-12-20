/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          950: "#030712",
          900: "#060d1f",
          850: "#0a142d",
          800: "#0f1c3d",
          700: "#162854",
        },
        cyber: {
          blue: "#2563eb",
          electric: "#3b82f6",
          cyan: "#06b6d4",
          glow: "#38bdf8",
        },
      },
      fontFamily: {
        sans: ["'Plus Jakarta Sans'", "Inter", "system-ui", "sans-serif"],
        mono: ["'JetBrains Mono'", "ui-monospace", "monospace"],
      },
      boxShadow: {
        cyber: "0 0 30px -8px rgba(6, 182, 212, 0.25)",
        card: "0 10px 30px -12px rgba(2, 6, 23, 0.7)",
      },
    },
  },
  plugins: [],
};
