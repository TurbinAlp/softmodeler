import { defineConfig } from "vitest/config";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  test: {
    include: ["tests/**/*.test.ts"],
  },
  resolve: {
    alias: {
      "diagram-js/lib/draw/BaseRenderer": path.resolve(
        __dirname,
        "../../node_modules/.pnpm/diagram-js@15.14.0/node_modules/diagram-js/lib/draw/BaseRenderer.js",
      ),
    },
  },
});
