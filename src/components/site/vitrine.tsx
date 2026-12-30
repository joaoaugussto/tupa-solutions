import { useScroll } from "motion/react";
import { useEffect, useRef, useState } from "react";

import emblema from "@/assets/tupa/emblema.webp";
import mechup from "@/assets/tupa/mechup.webp";
import type { MudarCor } from "@/components/site/cor";
import type { Palco } from "@/components/site/palco3d";
import { rolarPara } from "@/components/site/rolagem";
import { PARADAS, SISTEMAS, TROCA } from "@/components/site/telas";

type Foco = { sistema: 0 | 1 | null; tela: number };

function focoEm(p: number): Foco {
  const sistema = p > 0.1 && p < TROCA - 0.05 ? 0 : p > TROCA + 0.07 ? 1 : null;
  if (sistema === null) return { sistema, tela: 0 };
  const paradas = PARADAS[sistema];
  let tela = 0;
  paradas.forEach((v, i) => {
    if (i > 0 && p >= (paradas[i - 1]! + v) / 2) tela = i;
  });
  return { sistema, tela };
}

function temWebgl() {
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
}

function Nome({ i }: { i: 0 | 1 }) {
  return (
    <h3>
      {i === 0 && <img src={mechup} width="44" height="50" alt="" />}
      {SISTEMAS[i].nome}
    </h3>
  );
}

/** Sem 3D (movimento reduzido ou aparelho sem WebGL): os mesmos prints, parados. */
function VitrineParada() {
  return (
    <section id="sistemas" data-secao="sistemas" className="parada">
      <div className="faixa">
        {SISTEMAS.map((s, i) => (
          <article key={s.id} data-sistema={s.id}>
            <Nome i={i as 0 | 1} />
            <p className="vitrine-frase">{s.frase}</p>
            <ul>
              {s.telas.map((t) => (
                <li key={t.titulo}>
                  <img src={t.img} alt={`${s.nome}: ${t.titulo}`} loading="lazy" />
                  <h4>{t.titulo}</h4>
                  <p>{t.texto}</p>
                </li>
              ))}
            </ul>
            <a href="#contato" className="botao botao-linha">
              {s.acao}
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}

export function Vitrine({ mudar }: { mudar: MudarCor }) {
  const [modo, setModo] = useState<"3d" | "parado">("3d");
  const [pronto, setPronto] = useState(false);
  const [foco, setFoco] = useState<Foco>({ sistema: null, tela: 0 });
  const secao = useRef<HTMLElement>(null);
  const tela = useRef<HTMLCanvasElement>(null);
  const palco = useRef<Palco | null>(null);
  const alvo = useRef(0);
  const { scrollYProgress } = useScroll({ target: secao, offset: ["start start", "end end"] });

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !temWebgl()) {
      setModo("parado");
    }
  }, []);

  useEffect(() => {
    const el = secao.current;
    const canvas = tela.current;
    if (modo !== "3d" || !el || !canvas) return;
    let vivo = true;
    let visivel = false;
    let raf = 0;
    let antes = 0;
    let p = 0;
    let ultimo = "";

    const quadro = (agora: number) => {
      raf = 0;
      if (!vivo || !visivel) return;
      const dt = Math.min(0.05, (agora - antes) / 1000 || 0.016);
      antes = agora;
      alvo.current = scrollYProgress.get();
      p += (alvo.current - p) * (1 - Math.exp(-dt * 7));
      palco.current?.quadro(p, dt);
      const f = focoEm(p);
      const chave = `${f.sistema}-${f.tela}`;
      if (chave !== ultimo) {
        ultimo = chave;
        setFoco(f);
        if (f.sistema !== null) mudar(SISTEMAS[f.sistema].cor);
      }
      el.style.setProperty("--p", p.toFixed(4));
      raf = requestAnimationFrame(quadro);
    };
    const acordar = () => {
      if (!raf && vivo && visivel) {
        antes = performance.now();
        raf = requestAnimationFrame(quadro);
      }
    };

    // O 3D só é baixado quando a pessoa está chegando perto da seção.
    const perto = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        perto.disconnect();
        // O letreiro é desenhado com a fonte do site, então ela precisa estar pronta.
        const fonte = document.fonts.load('800 40px "Mona Sans Variable"').catch(() => null);
        Promise.all([import("@/components/site/palco3d"), fonte])
          .then(([{ criarPalco }]) => {
            if (!vivo) return;
            palco.current = criarPalco(
              canvas,
              {
                celular: SISTEMAS[0].telas.map((t) => t.img),
                notebook: SISTEMAS[1].telas.map((t) => t.img),
                emblema,
              },
              () => vivo && setPronto(true),
            );
          })
          .catch(() => vivo && setModo("parado"));
      },
      { rootMargin: "120% 0px 120% 0px" },
    );
    perto.observe(el);
    const naTela = new IntersectionObserver(([e]) => {
      visivel = !!e?.isIntersecting;
      acordar();
    });
    naTela.observe(el);
    const ro = new ResizeObserver(() => palco.current?.medir());
    ro.observe(canvas);
    const mirar = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      palco.current?.mirar(
        (e.clientX / window.innerWidth) * 2 - 1,
        (e.clientY / window.innerHeight) * 2 - 1,
      );
    };
    window.addEventListener("pointermove", mirar, { passive: true });

    return () => {
      vivo = false;
      cancelAnimationFrame(raf);
      perto.disconnect();
      naTela.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", mirar);
      palco.current?.destruir();
      palco.current = null;
    };
  }, [modo, mudar, scrollYProgress]);

  const irPara = (p: number) => {
    const el = secao.current;
    if (!el) return;
    const topo = el.getBoundingClientRect().top + window.scrollY;
    rolarPara(topo + p * (el.offsetHeight - window.innerHeight));
  };
  const arrasto = useRef<number | null>(null);

  if (modo === "parado") return <VitrineParada />;

  return (
    <section
      ref={secao}
      data-secao="sistemas"
      className="vitrine"
      data-foco={foco.sistema ?? undefined}
      aria-label="Sistemas da Tupã Solutions"
    >
      <span id="sistemas" className="vitrine-ancora" />
      <div className="vitrine-palco">
        <canvas
          ref={tela}
          data-pronto={pronto || undefined}
          aria-hidden="true"
          onPointerDown={(e) => {
            arrasto.current = e.clientX;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (arrasto.current === null) return;
            palco.current?.girar(e.clientX - arrasto.current);
            arrasto.current = e.clientX;
          }}
          onPointerUp={() => (arrasto.current = null)}
          onPointerCancel={() => (arrasto.current = null)}
        />
        <div className="faixa vitrine-grade">
          {SISTEMAS.map((s, i) => {
            const ativo = foco.sistema === i;
            return (
              <article
                key={s.id}
                className="vitrine-texto"
                data-ativo={ativo || undefined}
                data-sistema={s.id}
              >
                <Nome i={i as 0 | 1} />
                <p className="vitrine-frase">{s.frase}</p>
                <ol>
                  {s.telas.map((t, n) => (
                    <li key={t.titulo} data-ativo={(ativo && foco.tela === n) || undefined}>
                      <button
                        type="button"
                        tabIndex={ativo ? undefined : -1}
                        aria-current={ativo && foco.tela === n ? "true" : undefined}
                        onClick={() => irPara(PARADAS[i as 0 | 1][n]!)}
                      >
                        <strong>{t.titulo}</strong>
                        <span>{t.texto}</span>
                      </button>
                    </li>
                  ))}
                </ol>
                <a href="#contato" className="botao botao-linha" tabIndex={ativo ? undefined : -1}>
                  {s.acao}
                </a>
              </article>
            );
          })}
        </div>
        <p className="vitrine-nota">Telas reais, com dados de exemplo.</p>
      </div>
    </section>
  );
}
