/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f0f9ff", 100: "#e0f2fe", 500: "#0ea5e9",
          600: "#0284c7", 700: "#0369a1", 900: "#0c4a6e",
        },
      },
      fontFamily: { sans: ["-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "Helvetica Neue", "Arial", "sans-serif"] },
      keyframes: {
        fadeIn: { "0%": { opacity: 0 }, "100%": { opacity: 1 } },
      },
      animation: { fadeIn: "fadeIn 0.4s ease-in-out" },
    },
  },
  plugins: [],
};
