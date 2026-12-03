import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: { extend: { colors: {
    raspberry: "#C2185B", coral: "#FF6B61", tangerine: "#FF8A32",
    violet: "#6D3CCB", champagne: "#E9C98D", ink: "#291522"
  }, fontFamily: { display: ["Georgia", "serif"] } } },
  plugins: []
};
export default config;
