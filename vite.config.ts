import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Vercel serves the site from the domain root. The GitHub Pages workflow
// serves it from /basco-portfolio/, so it builds with that base instead.
export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? "/basco-portfolio/" : "/",
  plugins: [react(), tailwindcss()],
});
