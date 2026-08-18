import { defineConfig } from "vite";
import solid from "vite-plugin-solid";
import path from "node:path";

export default defineConfig({
  plugins: [solid()],
  server: { port: 3000 },
  resolve: {
    alias: {
      "@attedance/shared": path.resolve(__dirname, "../../packages/shared/src/index.ts"),
      "@attedance/api-client": path.resolve(__dirname, "../../packages/api-client/src/index.ts"),
    },
  },
});
