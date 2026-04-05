/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          50:  "#e8f0fe",
          100: "#c5d8fd",
          400: "#669df6",
          500: "#4285f4",
          600: "#1a73e8",
          700: "#1557b0",
          900: "#0d47a1",
        },
        surface: "#ffffff",
        muted:   "#f8f9fa",
        border:  "#e8eaed",
        text: {
          primary:   "#202124",
          secondary: "#5f6368",
          disabled:  "#9aa0a6",
        }
      },
      fontFamily: {
        sans:    ["DM Sans", "sans-serif"],
        heading: ["Sora", "sans-serif"],
      },
      borderRadius: { xl: "12px", "2xl": "16px" },
      boxShadow: {
        card: "0 1px 3px rgba(60,64,67,0.15), 0 1px 2px rgba(60,64,67,0.06)",
        "card-hover": "0 4px 12px rgba(60,64,67,0.2)",
      }
    }
  },
  plugins: [],
}
