import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// In development the React app (5173) forwards these paths to Flask (5000),
// so the session cookie stays same-origin and no CORS setup is needed.
const flask = "http://127.0.0.1:5000";
const proxied = ["/site-data", "/auth", "/manage", "/contact", "/uploads", "/resume"];

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: Object.fromEntries(proxied.map((p) => [p, { target: flask, changeOrigin: false }])),
  },
});
