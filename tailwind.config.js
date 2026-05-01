/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        hp: {
          navy: "#002855",
          gold: "#FFD000",
          blue: "#0071CE",
          dark: "#212121",
          grey: "#797979",
          lightGrey: "#F2F2F2",
          lightBlue: "#E6F0F8",
          lightGold: "#FFF4CC",
          green: "#2E7D32",
          lightGreen: "#E8F5E9",
          red: "#C8102E",
        },
      },
      boxShadow: {
        card: "0 2px 8px rgba(0, 40, 85, 0.08)",
        modal: "0 8px 24px rgba(0, 40, 85, 0.15)",
      },
      fontFamily: {
        hostplus: ["Tahoma", "Geneva", "Verdana", "sans-serif"],
      },
      maxWidth: {
        life: "600px",
      },
    },
  },
  plugins: [],
};
