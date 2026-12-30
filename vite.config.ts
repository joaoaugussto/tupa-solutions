import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";

// Endereço usado no canonical e na imagem de compartilhamento. A hospedagem informa sozinha.
// Quando houver domínio próprio, defina VITE_SITE_URL no painel da hospedagem.
const vercel = process.env["VERCEL_PROJECT_PRODUCTION_URL"];
// A Cloudflare informa o endereço daquela publicação (abc123.projeto.pages.dev).
// O endereço fixo do site é o mesmo sem a primeira parte.
const cloudflare = process.env["CF_PAGES_URL"]?.replace(
  /^https:\/\/[^.]+\.([^.]+\.pages\.dev)$/,
  "https://$1",
);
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
