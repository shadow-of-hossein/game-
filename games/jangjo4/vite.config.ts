import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
const root = dirname(fileURLToPath(import.meta.url));
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [
      { find: "../helpers/useAuth", replacement: resolve(root, "src/dev-stubs/useAuth.tsx") },
      { find: "../components/FlootRealtimeProvider", replacement: resolve(root, "src/dev-stubs/FlootRealtimeProvider.tsx") },
      { find: "../components/OAuthLoginButton", replacement: resolve(root, "src/dev-stubs/OAuthLoginButton.tsx") }
    ]
  },
  test: { environment: "jsdom" }
});