import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  root: "todo",
  base: "/",
  publicDir: "public",
  plugins: [react()],
  server: {
    host: "127.0.0.1",
    port: 5176,
  },
  preview: {
    host: "127.0.0.1",
    port: 4176,
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
});
