import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";

import emblema from "@/assets/tupa/emblema.webp";
import { EMAIL, INSTAGRAM, whatsapp } from "@/lib/site";

const LINKS = [
  ["Início", "inicio"],
  ["Sobre", "sobre"],
  ["Sistemas", "sistemas"],
  ["Diferenciais", "diferenciais"],
  ["Contato", "contato"],
] as const;

export function Marca() {
  return (
    <Link to="/" className="marca" aria-label="Tupã Solutions, página inicial">
      <img src={emblema} width="38" height="38" alt="" />
      <span>Tupã Solutions</span>
    </Link>
  );
}

export function Navegacao() {
  const [ativo, setAtivo] = useState("inicio");
  const [aberto, setAberto] = useState(false);

  useEffect(() => {
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          const secao = (e.target as HTMLElement).dataset["secao"];
          if (e.isIntersecting && secao) setAtivo(secao);
        }),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    document.querySelectorAll("[data-secao]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <header className={aberto ? "barra aberta" : "barra"}>
      <div className="barra-linha">
        <Marca />
        <nav id="menu" aria-label="Navegação principal">
          {LINKS.map(([nome, id]) => (
            <a
              key={id}
              href={`#${id}`}
              aria-current={ativo === id ? "true" : undefined}
              onClick={() => setAberto(false)}
            >
              {ativo === id && (
                <motion.span
                  layoutId="barra-ativo"
                  className="barra-ativo"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              )}
              <span>{nome}</span>
            </a>
          ))}
        </nav>
        <a href="#contato" className="botao botao-ambar botao-barra">
          <span className="so-largo">Fale com um especialista</span>
          <span className="so-estreito">Conversar</span>
        </a>
        <button
          type="button"
          className="barra-menu"
          aria-label={aberto ? "Fechar menu" : "Abrir menu"}
          aria-expanded={aberto}
          aria-controls="menu"
          onClick={() => setAberto(!aberto)}
        >
          {aberto ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}

export function Rodape() {
  return (
    <footer className="rodape">
      <div className="faixa rodape-linha">
        <Marca />
        <nav aria-label="Contatos">
          <a href={whatsapp("Oi! Vim pelo site da Tupã Solutions.")}>WhatsApp</a>
          <a href={INSTAGRAM}>Instagram</a>
          <a href="/services.html">Baixar os apps</a>
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
        </nav>
        <span>© {new Date().getFullYear()} Tupã Solutions</span>
      </div>
    </footer>
  );
}
