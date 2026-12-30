import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";

// Endereço oficial, usado no canonical, na imagem de compartilhamento e nos dados para o Google.
// Ao ligar um domínio próprio, troque aqui, em public/sitemap.xml e em public/robots.txt.
const endereco = process.env["VITE_SITE_URL"] ?? "https://tupasolutions.pages.dev";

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
