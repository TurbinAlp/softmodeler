import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

/** Resolve a workspace package's source entry relative to this config. */
const pkgSrc = (name: string) =>
  fileURLToPath(new URL(`../../packages/${name}/src/index.ts`, import.meta.url));

/**
 * In dev/build we alias the internal @softflow/* packages straight to their
 * TypeScript source instead of their built `dist/` output. This gives instant
 * HMR when editing a package and removes the "rebuild the package first" step
 * (and stale-export errors). The published `package.json` `exports` still point
 * at `dist/`, so consumers outside this repo are unaffected.
 */
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@softflow/flowable-moddle": pkgSrc("flowable-moddle"),
      "@softflow/modeler-core": pkgSrc("modeler-core"),
      "@softflow/palette-extensions": pkgSrc("palette-extensions"),
      "@softflow/properties-panel": pkgSrc("properties-panel"),
      "@softflow/tokens": pkgSrc("tokens"),
      "@softflow/ui-kit": pkgSrc("ui-kit"),
      "@softflow/validators": pkgSrc("validators"),
    },
  },
  server: {
    port: 5173,
  },
});
