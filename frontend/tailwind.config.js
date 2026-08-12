/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        zoom: {
          blue: "#0E71EB",
          blueHover: "#005CE6",
          darkBg: "#1A1D21",
          cardBg: "#24272C",
          hoverBg: "#2D3137",
          border: "#393E46",
          textMuted: "#9EA2A8",
          navBg: "#141619",
          meetingBg: "#0F1113",
          green: "#0E8A16",
          red: "#E53935",
        },
      },
    },
  },
  plugins: [],
};
