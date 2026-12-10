import { defineConfig } from "vite";
import legacy from "@vitejs/plugin-legacy";

export default defineConfig({
  devtools: {
    apply: "serve",
  },
  server: {
    proxy: { "/api": "http://localhost:3000" },
  },
  plugins: [legacy({ targets: ["defaults", "not IE 11"] })],
});
