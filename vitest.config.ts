import path from "node:path";
import { defineConfig } from "vitest/config";

const resolvePath = (relativePath: string) => path.resolve(__dirname, relativePath);

export default defineConfig({
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: "./vitest.setup.ts",
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
    coverage: {
      provider: "v8",
      reporter: ["text", "html"],
    },
    typecheck: {
      tsconfig: "./tsconfig.vitest.json",
    },
  },
  resolve: {
    alias: {
      "@": resolvePath("src"),
      "@lib": resolvePath("src/lib"),
      "@utils": resolvePath("src/utils"),
      "@types": resolvePath("src/types"),
      "@db": resolvePath("db"),
      "@features": resolvePath("src/features"),
    },
  },
});
