/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        primary: {
          50: "#E8F0FF",
          100: "#C7D8FF",
          200: "#94B4FF",
          300: "#6090FF",
          400: "#2D6CFF",
          500: "#165DFF",
          600: "#0E4BCC",
          700: "#0A3999",
          800: "#072766",
          900: "#031533",
        },
        danger: {
          50: "#FFECEC",
          100: "#FFC9C9",
          200: "#FF9494",
          300: "#FF5F5F",
          400: "#F53F3F",
          500: "#D92626",
          600: "#B31D1D",
          700: "#8C1414",
          800: "#660C0C",
          900: "#400303",
        },
        warning: {
          50: "#FFF4E6",
          100: "#FFE1B8",
          200: "#FFC78A",
          300: "#FFAD5C",
          400: "#FF942E",
          500: "#FF7D00",
          600: "#CC6400",
          700: "#994B00",
          800: "#663200",
          900: "#331900",
        },
        success: {
          50: "#E6FAEB",
          100: "#B8F0C4",
          200: "#8AE69D",
          300: "#5CDB76",
          400: "#2ED14F",
          500: "#00B42A",
          600: "#009022",
          700: "#006C19",
          800: "#004811",
          900: "#002408",
        },
        bg: {
          start: "#0A1628",
          end: "#102A43",
        },
        card: {
          bg: "rgba(255, 255, 255, 0.08)",
          border: "rgba(255, 255, 255, 0.12)",
        },
      },
      fontFamily: {
        sans: ["Noto Sans SC", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      backgroundImage: {
        "gradient-dark": "linear-gradient(135deg, #0A1628 0%, #102A43 100%)",
        "gradient-card":
          "linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.02) 100%)",
        "gradient-primary":
          "linear-gradient(135deg, #165DFF 0%, #0E4BCC 100%)",
        "gradient-danger":
          "linear-gradient(135deg, #F53F3F 0%, #D92626 100%)",
        "gradient-success":
          "linear-gradient(135deg, #00B42A 0%, #009022 100%)",
        "gradient-warning":
          "linear-gradient(135deg, #FF7D00 0%, #CC6400 100%)",
      },
      boxShadow: {
        glow: "0 0 20px rgba(22, 93, 255, 0.3)",
        "glow-danger": "0 0 20px rgba(245, 63, 63, 0.3)",
        "glow-success": "0 0 20px rgba(0, 180, 42, 0.3)",
        "glow-warning": "0 0 20px rgba(255, 125, 0, 0.3)",
        "card-glow":
          "0 4px 24px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.1)",
      },
      animation: {
        "pulse-glow": "pulse-glow 2s ease-in-out infinite",
        "fade-in": "fade-in 0.6s ease-out forwards",
        "slide-in": "slide-in 0.4s ease-out forwards",
        "count-up": "count-up 1.5s ease-out forwards",
        "staggered-reveal": "staggered-reveal 0.8s ease-out forwards",
        "slide-in-right": "slide-in-right 0.3s ease-out forwards",
      },
      keyframes: {
        "pulse-glow": {
          "0%, 100%": {
            boxShadow: "0 0 5px rgba(22, 93, 255, 0.5)",
            opacity: "1",
          },
          "50%": {
            boxShadow: "0 0 20px rgba(22, 93, 255, 0.8)",
            opacity: "0.8",
          },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "slide-in": {
          "0%": { transform: "translateY(20px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        "count-up": {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "staggered-reveal": {
          "0%": { opacity: "0", transform: "translateY(15px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "slide-in-right": {
          "0%": { transform: "translateX(100%)", opacity: "0" },
          "100%": { transform: "translateX(0)", opacity: "1" },
        },
      },
      backdropBlur: {
        xs: "2px",
      },
    },
  },
  plugins: [],
};
