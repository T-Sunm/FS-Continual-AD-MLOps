import { defineConfig } from "vite";
import tailwind from "@tailwindcss/vite";

export default defineConfig({
  plugins: [tailwind()],
  build: {
    outDir: "frontend/dist",
    cssCodeSplit: false,
    rollupOptions: {
      input: "frontend/src/main.tsx",
      output: {
        entryFileNames: "app.js",
        assetFileNames: (a) =>
          a.names.some((n) => n.endsWith(".css"))
            ? "app.css"
            : "assets/[name]-[hash][extname]",
      },
    },
  },
  base: "/dist/",
});
