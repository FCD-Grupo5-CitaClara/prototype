import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";

/**
 * En GitHub Pages el sitio se publica bajo /<nombre-del-repositorio>/.
 * El flujo de trabajo define BASE_PATH con ese prefijo (vacío si hay dominio propio).
 */
const basePath = (process.env["BASE_PATH"] ?? "").replace(/\/+$/, "");

export default defineConfig({
  base: `${basePath}/`,
  plugins: [
    tsConfigPaths(),
    tailwindcss(),
    tanstackStart({
      prerender: {
        enabled: true,
        crawlLinks: false,
        failOnError: true,
      },
    }),
    viteReact(),
  ],
});
