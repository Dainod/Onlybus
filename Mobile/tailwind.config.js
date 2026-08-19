/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: "#2D6CDF",
        primaryDark: "#1F4FBF",
        secondary: "#5B8DEF",

        success: "#16A34A",
        warning: "#F59E0B",
        danger: "#DC2626",

        background: "#F8FAFC",
        surface: "#FFFFFF",

        text: "#0F172A",
        textSecondary: "#64748B",

        border: "#E2E8F0",
      },
    },
  },
  plugins: [],
};