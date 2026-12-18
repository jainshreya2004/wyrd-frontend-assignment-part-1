import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // Relative base makes the build work on Vercel, Netlify, and GitHub Pages subpaths.
  base: "./",
});
