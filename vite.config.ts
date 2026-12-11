import stylex from "@stylexjs/unplugin";
import { defineConfig } from "vite";

export default defineConfig(({ command }) => ({
  plugins: [
    stylex.vite({
      dev: command === "serve",
      runtimeInjection: false,
      useCSSLayers: true,
    }),
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          // Contest data grows independently of the app and is still loaded at startup.
          const contest = id.match(/\/src\/data\/contests\/([^/]+)\.json$/);
          if (contest) return `contest-${contest[1]}`;
        },
      },
    },
  },
  server: { host: "127.0.0.1" },
}));
