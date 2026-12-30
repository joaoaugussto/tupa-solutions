import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { Contato } from "@/components/site/contato";
import type { Cor } from "@/components/site/cor";
import { Diferenciais } from "@/components/site/diferenciais";
import { Funcoes } from "@/components/site/faixa";
import { Fundo } from "@/components/site/fundo";
import { Hero } from "@/components/site/hero";
import { Navegacao, Rodape } from "@/components/site/moldura";
import { ligarRolagem } from "@/components/site/rolagem";
import { Sobre } from "@/components/site/sobre";
import { Vitrine } from "@/components/site/vitrine";
import { SITE_URL } from "@/lib/site";

const titulo = "Tupã Tech: do rascunho ao sistema";
const descricao =
  "Você conta como o seu negócio funciona. A Tupã Tech desenha, constrói e coloca o sistema para rodar.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: titulo },
      { name: "description", content: descricao },
      { property: "og:title", content: titulo },
      { property: "og:description", content: descricao },
      { property: "og:type", content: "website" },
      { property: "og:url", content: SITE_URL },
      { property: "og:image", content: `${SITE_URL}/og.jpg` },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:locale", content: "pt_BR" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: `${SITE_URL}/og.jpg` },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/` }],
  }),
  component: Home,
});

export function Home() {
  const [cor, setCor] = useState<Cor>("verde");

  useEffect(ligarRolagem, []);

  return (
    <div className="site" data-cor={cor}>
      <Fundo cor={cor} />
      <Navegacao />
      <main>
        <Hero />
        <Funcoes />
        <Sobre mudar={setCor} />
        <Vitrine mudar={setCor} />
        <Diferenciais mudar={setCor} />
        <Contato mudar={setCor} />
      </main>
      <Rodape />
    </div>
  );
}
