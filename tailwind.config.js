export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        nude: {
          950: "#3A2D28",
          700: "#A48374",
          500: "#CBAD8D",
          300: "#D1C7BD",
          100: "#EBE3DB",
          50: "#F1EDE6",
        },
        dark: "#3A2D28",
      },
      transitionDuration: {
        "700": "700ms",
      },
      animation: {
        "fade-in": "fadeIn 0.5s ease-in-out",
        "slide-in-from-bottom": "slideInFromBottom 0.5s ease-out",
        "zoom-in-95": "zoomIn95 0.5s ease-out",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideInFromBottom: {
          "0%": { transform: "translateY(20px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        zoomIn95: {
          "0%": { transform: "scale(0.95)", opacity: "0" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
      },
    },
  },
  plugins: [],
};