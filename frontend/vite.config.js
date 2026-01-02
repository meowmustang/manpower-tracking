import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // 👈 allows LAN + ngrok
    allowedHosts: [
      ".ngrok-free.dev", // 👈 allow ALL ngrok subdomains
    ],
  },
});
