import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// base "./" keeps every asset path relative, so the build works on
// GitHub Pages at https://<user>.github.io/<repo>/ and on a custom domain.
export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
});
