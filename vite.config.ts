import { resolve } from "node:path"
import { globSync, readFileSync } from "node:fs"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

export default defineConfig({
  base: "./",
  plugins: [
    {
      name: "theme-first-paint",
      transformIndexHtml: {
        order: "pre",
        handler() {
          return [
            { tag: "meta", attrs: { name: "color-scheme", content: "light dark" }, injectTo: "head-prepend" },
            { tag: "script", children: readFileSync(resolve(__dirname, "src/theme-first-paint.js"), "utf8"), injectTo: "head-prepend" },
            { tag: "style", children: readFileSync(resolve(__dirname, "src/theme-first-paint.css"), "utf8"), injectTo: "head-prepend" },
          ]
        },
      },
    },
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      "@": resolve(__dirname, "src"),
    },
  },
  build: {
    rollupOptions: {
      input: ["index.html", "templates/index.html", ...globSync("templates/*/index.html", { cwd: __dirname })]
        .map((entry) => resolve(__dirname, entry)),
    },
  },
})
