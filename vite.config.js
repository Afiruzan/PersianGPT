import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // The same-origin Worker serves both the app and /api routes.
  base: "/",
  build: {
    outDir: "dist",
    sourcemap: false
  }
});
