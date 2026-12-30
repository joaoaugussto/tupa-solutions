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
import { EMAIL, INSTAGRAM, SITE_URL, WHATSAPP_NUMERO } from "@/lib/site";

const titulo = "Tupã Solutions | Desenvolvimento de sistemas sob medida";
const descricao =
  "A Tupã Solutions é uma empresa de desenvolvimento de sistemas sob medida para pequenos negócios: oficina, obra, estoque e financeiro, no celular e no computador.";

// Diz ao Google, em formato que ele entende, quem é a empresa.
const empresa = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SITE_URL}/#empresa`,
  name: "Tupã Solutions",
  alternateName: ["Tupa Solutions", "TupaSolutions"],
  url: `${SITE_URL}/`,
  logo: `${SITE_URL}/logo.png`,
  image: `${SITE_URL}/og.jpg`,
  description: descricao,
  email: EMAIL,
  telephone: `+${WHATSAPP_NUMERO}`,
  areaServed: "BR",
  knowsAbout: ["Desenvolvimento de sistemas", "Sistemas web", "Aplicativos para empresas"],
  sameAs: [INSTAGRAM],
};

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
    scripts: [{ type: "application/ld+json", children: JSON.stringify(empresa) }],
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
