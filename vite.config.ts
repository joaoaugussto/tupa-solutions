import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";

// Endereço usado no canonical e na imagem de compartilhamento. A hospedagem informa sozinha
// (URL na Netlify, VERCEL_PROJECT_PRODUCTION_URL na Vercel) e passa a ser o domínio próprio
// assim que um for ligado ao projeto.
const vercel = process.env["VERCEL_PROJECT_PRODUCTION_URL"];
const netlify = process.env["NETLIFY"] ? process.env["URL"] : undefined;
const endereco =
  process.env["VITE_SITE_URL"] ??
  netlify ??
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
