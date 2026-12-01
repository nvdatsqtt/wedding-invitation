import { defineConfig } from "vitest/config";
import path from "path";

// Cấu hình Vitest kiểm thử logic lõi không cần DOM nặng
export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
