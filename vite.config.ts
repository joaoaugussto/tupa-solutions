import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";

// Endereço usado no canonical e na imagem de compartilhamento. Com domínio próprio,
// troque o endereço da Cloudflare abaixo.
const vercel = process.env["VERCEL_PROJECT_PRODUCTION_URL"];
// A Cloudflare não informa o endereço durante o build, então ele fica fixo aqui.
const cloudflare =
  process.env["CF_PAGES"] || process.env["WORKERS_CI"] ? "https://tupatech.pages.dev" : undefined;
const endereco =
  process.env["VITE_SITE_URL"] ??
  cloudflare ??
  (vercel ? `https://${vercel}` : "http://localhost:3000");

export default defineConfig({
  define: { "import.meta.env.VITE_SITE_URL": JSON.stringify(endereco) },
  plugins: [
    tsconfigPaths(),
    tailwindcss(),
    // O site não tem servidor: cada página vira HTML pronto em dist/client.
    tanstackStart({
      prerender: { enabled: true, crawlLinks: false, failOnError: true },
      pages: [{ path: "/" }],
    }),
    react(),
  ],
});
