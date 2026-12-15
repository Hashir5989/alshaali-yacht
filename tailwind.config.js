/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        goldAccent: {
          DEFAULT: "#B99A61",
          hover: "#A68B65",
          soft: "rgba(185, 154, 97, 0.12)",
        },
        luxury: {
          ivory: "#F4F3F1",
          sand: "#E5E2DC",
          cream: "#F4F3F1",
          gray: "#E5E2DC",
          slate: "#172B3A",
          footer: "#171B1B",
          slateMuted: "#686A67",
          slateText: "#A9B1BA",
          ink: "#252827",
          muted: "#686A67",
          border: "#D8D5CE",
        },
        // Azimut Yachts Italian Luxury Minimalist Palette
        azimut: {
          white: "#FFFFFF",
          offwhite: "#F4F4F2",
          charcoal: "#202020",
          black: "#141414",
          grey: "#777777",
          border: "#E5E5E5",
        },
        // Re-mapping all legacy color tokens to ensure 100% adherence to Azimut palette
        forest: {
          DEFAULT: "#202020",
          deep: "#141414",
          dark: "#202020",
          light: "#333333",
          card: "#FFFFFF",
          cardHover: "#F4F4F2",
        },
        ivory: {
          DEFAULT: "#F4F4F2",
          light: "#FFFFFF",
          dark: "#EAEAE8",
          muted: "#777777",
          faint: "rgba(0,0,0,0.04)",
          fainter: "rgba(0,0,0,0.02)",
        },
        gold: {
          DEFAULT: "#202020",
          light: "#333333",
          dark: "#141414",
          bronze: "#202020",
          soft: "rgba(32, 32, 32, 0.08)",
        },
        sage: {
          DEFAULT: "#777777",
          light: "#999999",
          dark: "#555555",
        },
        navy: {
          DEFAULT: "#202020",
          deep: "#141414",
          ink: "#202020",
          sapphire: "#333333",
          dark: "#141414",
          card: "#FFFFFF",
          cardHover: "#F4F4F2",
        },
        stone: {
          DEFAULT: "#F4F4F2",
          muted: "#777777",
          faint: "rgba(0,0,0,0.04)",
          fainter: "rgba(0,0,0,0.02)",
        },
        silver: "#777777",
        steel: "#777777",
      },
      fontFamily: {
        luxurySerif: [
          "var(--font-luxury-serif)",
          "Cormorant Garamond",
          "Georgia",
          "serif",
        ],
        luxurySans: [
          "var(--font-luxury-sans)",
          "Inter",
          "-apple-system",
          "BlinkMacSystemFont",
          "sans-serif",
        ],
        sans: [
          "Inter",
          "-apple-system",
          "BlinkMacSystemFont",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
        serif: [
          "Helvetica Neue",
          "Arial",
          "Inter",
          "sans-serif",
        ],
        heading: [
          "Helvetica Neue",
          "Arial",
          "Inter",
          "sans-serif",
        ],
      },
      letterSpacing: {
        widest: ".22em",
        ultra: ".3em",
        mega: ".38em",
      },
      animation: {
        "slow-zoom": "zoomSlow 24s infinite alternate ease-in-out",
        "pulse-subtle": "pulseSubtle 4s infinite ease-in-out",
        "float": "float 6s ease-in-out infinite",
      },
      keyframes: {
        zoomSlow: {
          "0%": { transform: "scale(1)" },
          "100%": { transform: "scale(1.06)" },
        },
        pulseSubtle: {
          "0%, 100%": { opacity: 0.6 },
          "50%": { opacity: 1 },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-4px)" },
        },
      },
    },
  },
  plugins: [],
};
