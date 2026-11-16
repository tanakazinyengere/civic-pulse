import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// The Turso-backed API runs from `server/dev.mjs` (or `npm run dev:api`) and
// reads TURSO_DATABASE_URL / TURSO_AUTH_TOKEN from the ignored `.env` file.
// Only the opaque session token ever reaches the browser bundle.
const apiPort = process.env.API_PORT || "8787";

// https://vitejs.dev/config/
export default defineConfig({
  base: './',
  server: {
    host: "::",
    port: 8091,
    strictPort: true,
    hmr: {
      overlay: false,
    },
    proxy: {
      "/api": {
        target: `http://127.0.0.1:${apiPort}`,
        changeOrigin: false,
      },
    },
  },
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
    dedupe: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime"],
  },
});
