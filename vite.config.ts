import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Tailwind v4 uses the official Vite plugin for the smoothest setup.
export default defineConfig({
  plugins: [react(), tailwindcss()],
});
