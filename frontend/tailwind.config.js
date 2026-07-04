/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Design tokens — see docs/ARCHITECTURE.md "Design System" section.
        ink: {
          DEFAULT: "#0A0E14", // page background
          surface: "#12161F", // card / panel background
          raised: "#171C27", // hover / raised surface
          border: "#232938",
        },
        cipher: {
          DEFAULT: "#4FD1C5", // primary accent — "ciphertext teal"
          dim: "#3AA89D",
          glow: "rgba(79, 209, 197, 0.35)",
        },
        gold: {
          DEFAULT: "#C9A961", // secondary accent — "ledger gold"
          dim: "#A98A46",
        },
        ash: {
          DEFAULT: "#E6E9EF", // primary text
          muted: "#8A94A6", // secondary text
          faint: "#5B6472",
        },
        risk: {
          low: "#4FD1C5",
          medium: "#C9A961",
          high: "#E07856",
        },
      },
      fontFamily: {
        display: ["var(--font-space-grotesk)", "sans-serif"],
        body: ["var(--font-inter)", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "monospace"],
      },
      backgroundImage: {
        "grid-fade":
          "linear-gradient(to bottom, transparent, #0A0E14 85%), linear-gradient(#232938 1px, transparent 1px), linear-gradient(90deg, #232938 1px, transparent 1px)",
      },
      boxShadow: {
        cipher: "0 0 40px -10px rgba(79, 209, 197, 0.25)",
        panel: "0 8px 32px -8px rgba(0,0,0,0.5)",
      },
      keyframes: {
        scramble: { "0%,100%": { opacity: 0.4 }, "50%": { opacity: 1 } },
        "fade-up": { from: { opacity: 0, transform: "translateY(12px)" }, to: { opacity: 1, transform: "translateY(0)" } },
        shimmer: { "0%": { backgroundPosition: "-200% 0" }, "100%": { backgroundPosition: "200% 0" } },
      },
      animation: {
        scramble: "scramble 1.4s ease-in-out infinite",
        "fade-up": "fade-up 0.6s ease-out both",
        shimmer: "shimmer 2.5s linear infinite",
      },
    },
  },
  plugins: [],
};
