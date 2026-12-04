import path from "node:path";
import { defineConfig } from "vitest/config";

const here = (p: string) => path.resolve(process.cwd(), p);

export default defineConfig({
  // The project.tsconfig uses `jsx: preserve` for Next, so point esbuild at
  // React's automatic runtime for the component tests.
  esbuild: { jsx: "automatic" },
  resolve: {
    alias: {
      "@": here("./src"),
      // Next.js runtime entries need an app-router/DOM harness that plain
      // Vitest does not provide, so tests resolve them to small stand-ins.
      "next/link": here("./tests/stubs/next-link.tsx"),
      "next/image": here("./tests/stubs/next-image.tsx"),
      "next/server": here("./tests/stubs/next-server.ts"),
      "next/headers": here("./tests/stubs/next-headers.ts"),
      "next/font/google": here("./tests/stubs/next-font-google.ts"),
    },
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.{ts,tsx}"],
    setupFiles: ["./tests/setup.ts"],
    css: false,
    clearMocks: true,
    unstubEnvs: true,
    unstubGlobals: true,
  },
});
