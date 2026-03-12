/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primaryBlue: "#183170",
        primaryAccent: "#3B71FB",
        accentOrange: "#FF7928",
        darkBg: "#0b0909",
      },
      fontFamily: {
        unna: ["Unna", "serif"],
        dmsans: ["DM Sans", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
