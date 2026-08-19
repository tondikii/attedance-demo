/** @type {import('tailwindcss').Config} */
export default {
  content: ["./src/**/*.{astro,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Design system tokens — mirrors design-system/attedance/MASTER.md
        primary: {
          DEFAULT: "#0D9488",
          hover: "#0F766E",
          soft: "#CCFBF1",
        },
        secondary: "#14B8A6",
        background: "#F0FDFA",
        foreground: "#134E4A",
        muted: {
          DEFAULT: "#E8F1F4",
          foreground: "#475569",
        },
        border: "#99F6E4",
        destructive: "#DC2626",
        card: "#FFFFFF",
      },
      fontFamily: {
        sans: ["Plus Jakarta Sans", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        sm: "0 1px 2px rgba(0,0,0,0.05)",
        md: "0 4px 6px rgba(0,0,0,0.1)",
        lg: "0 10px 15px rgba(0,0,0,0.1)",
        xl: "0 20px 25px rgba(0,0,0,0.15)",
      },
      borderRadius: {
        sm: "8px",
        md: "12px",
        lg: "16px",
      },
      spacing: {
        xs: "4px",
        sm: "8px",
        md: "16px",
        lg: "24px",
        xl: "32px",
        "2xl": "48px",
        "3xl": "64px",
      },
      maxWidth: {
        container: "1200px",
      },
    },
  },
  plugins: [],
};
