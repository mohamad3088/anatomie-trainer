import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";
import { devApi } from "./scripts/devApi";

export default defineConfig({
  base: "./",
  plugins: [
    react(),
    tailwindcss(),
    devApi(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["icon.svg", "figs/*", "figs-bio/*", "figs-cel/*"],
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,png,jpg,jpeg,json}"],
        maximumFileSizeToCacheInBytes: 16 * 1024 * 1024,
        // de histologiefoto's zijn groot: niet vooraf downloaden, wel bewaren zodra je ze gezien hebt
        globIgnores: ["figs-oud-examen/**", "figs-histo/**", "figs-anatomie/**", "figs-anki/**", "figs-nefro/**", "figs-adem/**"],
        runtimeCaching: [{ urlPattern: /\/figs-adem\//, handler: "CacheFirst", options: { cacheName: "figs-adem", expiration: { maxEntries: 200 } } }, { urlPattern: /\/figs-nefro\//, handler: "CacheFirst", options: { cacheName: "figs-nefro", expiration: { maxEntries: 200 } } }, { urlPattern: /\/figs-oud-examen\//, handler: "CacheFirst", options: { cacheName: "figs-oud-examen", expiration: { maxEntries: 200 } } }, { urlPattern: /\/figs-histo\//, handler: "CacheFirst", options: { cacheName: "figs-histo", expiration: { maxEntries: 600 } } }, { urlPattern: /\/figs-anki\//, handler: "CacheFirst", options: { cacheName: "figs-anki", expiration: { maxEntries: 500 } } }, { urlPattern: /\/figs-anatomie\//, handler: "CacheFirst", options: { cacheName: "figs-anatomie", expiration: { maxEntries: 300 } } }],
      },
      manifest: {
        name: "Geneeskunde Trainer", short_name: "Geneeskunde", lang: "nl", display: "standalone",
        background_color: "#12112a", theme_color: "#6d5bf0", start_url: "./", scope: "./",
        icons: [{ src: "icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any maskable" }],
      },
    }),
  ],
  test: { environment: "node", include: ["src/**/*.test.ts"], setupFiles: ["src/test-setup.ts"] },
});
