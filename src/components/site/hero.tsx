import { MoveHorizontal } from "lucide-react";
import { useScroll } from "motion/react";
import { useEffect, useRef } from "react";

import gravura from "@/assets/tupa/capivara-gravura.webp";
import capivara from "@/assets/tupa/capivara-notebook.webp";
import Magnet from "@/components/reactbits/Magnet";
import { Painel } from "@/components/site/painel";

const REPOUSO = 51;
const FORA_ESQ = -16;
const FORA_DIR = 116;

const RECADOS = [
  ["cliente anotado em três lugares", "Cliente com histórico"],
  ["o valor não bate", "Caixa conferido"],
  ["quem fez? quando?", "Quem fez e quando"],
] as const;

function Texto({ copia }: { copia?: boolean }) {
  // Os dois lados repetem o texto na mesma posição. O raio só troca o mundo em volta.
  const H = copia ? "p" : "h1";
  const tab = copia ? -1 : undefined;
  return (
    <div className="hero-texto">
      <H className="hero-titulo">
        Do rascunho
        <br /> ao sistema.
      </H>
      <p>
        Você conta como o seu negócio funciona. A Tupã Solutions desenha, constrói e coloca o
        sistema para rodar.
      </p>
      <div className="botoes">
        <Magnet padding={50} magnetStrength={5}>
          <a href="#contato" className="botao botao-ambar" tabIndex={tab}>
            Começar meu projeto
          </a>
        </Magnet>
        <a href="#sistemas" className="botao botao-linha" tabIndex={tab}>
          Ver sistemas
        </a>
      </div>
    </div>
  );
}

function Cena({ rascunho }: { rascunho?: boolean }) {
  return (
    <div className="cena" aria-hidden={rascunho || undefined}>
      <div className="cena-painel">
        <Painel rascunho={rascunho ?? false} />
        {RECADOS.map(([ruim, bom], i) => (
          <span className={`recado recado-${i}`} key={bom}>
            {rascunho ? ruim : bom}
          </span>
        ))}
      </div>
      <img
        className="cena-capivara"
        src={rascunho ? gravura : capivara}
        width="710"
        height="860"
        alt={rascunho ? "" : "Capivara da Tupã Solutions trabalhando em um notebook"}
        fetchPriority="high"
        draggable={false}
      />
    </div>
  );
}

// Silhueta do raio em % da tela: [deslocamento horizontal, altura]
const RAIO = [
  [8.5, 0],
  [-1.2, 50],
  [2.8, 45.5],
  [-8.5, 100],
] as const;
const DIVISOES = [13, 2, 14];

export function Hero() {
  const trilho = useRef<HTMLElement>(null);
  const palco = useRef<HTMLDivElement>(null);
  const papel = useRef<HTMLDivElement>(null);
  const tela = useRef<HTMLCanvasElement>(null);
  const pega = useRef<HTMLButtonElement>(null);
  const alvo = useRef(REPOUSO);
  const acordar = useRef<() => void>(() => {});
  const { scrollYProgress } = useScroll({ target: trilho, offset: ["start start", "end end"] });

  useEffect(() => {
    const el = palco.current!;
    const luz = papel.current!;
    const canvas = tela.current!;
    const botao = pega.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const calmo = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let W = 1;
    let H = 1;
    let dpr = 1;
    let x = calmo ? REPOUSO : FORA_DIR;
    let v = 0;
    let raf = 0;
    let antes = 0;
    let visivel = true;
    let mx = 0;
    let my = 0;
    let mxAlvo = 0;
    let myAlvo = 0;
    let faiscas: number[][][] = [];
    let proximaFaisca = 0;
    let varrido = -1;
    alvo.current = calmo ? REPOUSO : FORA_DIR;

    const medir = () => {
      W = el.clientWidth;
      H = el.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      acordar.current();
    };

    // O mesmo caminho recorta o papel e desenha a descarga, então nunca desalinham.
    const caminho = (tempo: number, forca: number) => {
      const base = Math.max(W, 760) / 100;
      const px = (x / 100) * W;
      const pontos: number[][] = [];
      for (let s = 0; s < 3; s++) {
        const [ax, ay] = RAIO[s]!;
        const [bx, by] = RAIO[s + 1]!;
        const n = DIVISOES[s]!;
        for (let i = s === 0 ? 0 : 1; i <= n; i++) {
          const t = i / n;
          const id = s * 31 + i;
          const canto = t === 0 || t === 1 ? 0.15 : 1;
          const ruido =
            Math.sin(id * 12.9 + tempo * 6.1) * 0.6 + Math.sin(id * 4.7 - tempo * 9.7) * 0.4;
          pontos.push([
            px + (ax + (bx - ax) * t) * base + ruido * forca * canto,
            ((ay + (by - ay) * t) / 100) * H,
          ]);
        }
      }
      return pontos;
    };

    const risco = (pontos: number[][], largura: number, cor: string) => {
      ctx.beginPath();
      pontos.forEach(([a, b], i) => (i ? ctx.lineTo(a!, b!) : ctx.moveTo(a!, b!)));
      ctx.lineWidth = largura;
      ctx.strokeStyle = cor;
      ctx.stroke();
    };

    const novasFaiscas = (pontos: number[][], energia: number) => {
      const lista: number[][][] = [];
      for (let f = 0; f < 2; f++) {
        lista.push(
          pontos.map(([a, b]) => [
            a! + (Math.random() - 0.5) * (18 + energia),
            b! + (Math.random() - 0.5) * 10,
          ]),
        );
      }
      const galhos = 2 + Math.round(energia / 14);
      for (let g = 0; g < galhos; g++) {
        const p = pontos[Math.floor(Math.random() * pontos.length)]!;
        const lado = Math.random() > 0.5 ? 1 : -1;
        const galho = [[p[0]!, p[1]!]];
        const passos = 3 + Math.floor(Math.random() * 4);
        for (let i = 1; i <= passos; i++) {
          const u = galho[i - 1]!;
          galho.push([
            u[0]! + lado * (8 + Math.random() * 20),
            u[1]! + (Math.random() - 0.25) * 28,
          ]);
        }
        lista.push(galho);
      }
      return lista;
    };

    const quadro = (agora: number) => {
      raf = 0;
      if (!visivel || document.hidden) return;
      const dt = Math.min(0.032, (agora - antes) / 1000 || 0.016);
      antes = agora;
      const tempo = agora / 1000;

      // Rolar a página termina o serviço: o raio varre o rascunho para fora.
      const p = Math.min(1, scrollYProgress.get() / 0.62);
      const s = calmo ? 0 : p * p * (3 - 2 * p);
      const destino = alvo.current + (FORA_ESQ - alvo.current) * s;
      v += ((destino - x) * 95 - v * 15) * dt;
      x += v * dt;
      if (calmo) {
        x = destino;
        v = 0;
      }
      mx += (mxAlvo - mx) * Math.min(1, dt * 6);
      my += (myAlvo - my) * Math.min(1, dt * 6);
      el.style.setProperty("--mx", mx.toFixed(4));
      el.style.setProperty("--my", my.toFixed(4));
      if (Math.abs(s - varrido) > 0.0005) {
        varrido = s;
        el.style.setProperty("--s", s.toFixed(4));
      }

      const energia = Math.min(34, Math.abs(v) * 0.16);
      const mexendo = Math.abs(v) > 0.05 || Math.abs(destino - x) > 0.02;
      const pontos = caminho(tempo, 3 + energia);
      if (mexendo || !luz.style.clipPath) {
        luz.style.clipPath = `polygon(0 0,${pontos
          .map(([a, b]) => `${a!.toFixed(1)}px ${b!.toFixed(1)}px`)
          .join(",")},0 100%)`;
        ultimo = pontos;
      }
      const fio = mexendo ? pontos : ultimo;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      if (x > FORA_ESQ + 2 && x < FORA_DIR - 1) {
        ctx.lineJoin = "round";
        ctx.lineCap = "round";
        risco(fio, 30 + energia, "rgba(255,154,26,.09)");
        risco(fio, 14, "rgba(255,154,26,.24)");
        if (!calmo) {
          if (agora > proximaFaisca) {
            faiscas = novasFaiscas(fio, energia);
            proximaFaisca = agora + 55 + Math.random() * 70;
          }
          faiscas.forEach((f, i) => risco(f, i < 2 ? 1 : 1.3, "rgba(255,176,72,.55)"));
        }
        risco(fio, 5, "#ffa632");
        risco(fio, 2, "#fff6e0");
      }
      const meio = fio[W < 860 ? 25 : 13]!;
      botao.style.transform = `translate3d(${meio[0]!.toFixed(1)}px,${(meio[1]! - H * 0.022).toFixed(1)}px,0)`;
      botao.style.opacity = String(1 - Math.min(1, s * 3));

      const parado = calmo && !mexendo;
      if (!parado) raf = requestAnimationFrame(quadro);
    };
    let ultimo: number[][] = caminho(0, 3);

    acordar.current = () => {
      if (!raf && visivel) raf = requestAnimationFrame(quadro);
    };
    const parar = scrollYProgress.on("change", () => acordar.current());
    const ro = new ResizeObserver(() => {
      luz.style.clipPath = "";
      medir();
    });
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => {
      visivel = !!e?.isIntersecting;
      antes = performance.now();
      acordar.current();
    });
    io.observe(el);
    const mouse = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || calmo) return;
      mxAlvo = (e.clientX / window.innerWidth) * 2 - 1;
      myAlvo = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", mouse, { passive: true });
    const abertura = window.setTimeout(() => {
      if (alvo.current === FORA_DIR) alvo.current = REPOUSO;
    }, 900);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(abertura);
      window.removeEventListener("pointermove", mouse);
      parar();
      ro.disconnect();
      io.disconnect();
    };
  }, [scrollYProgress]);

  const mover = (clientX: number) => {
    const r = palco.current!.getBoundingClientRect();
    alvo.current = Math.min(112, Math.max(-12, ((clientX - r.left) / r.width) * 100));
    pega.current!.setAttribute(
      "aria-valuenow",
      String(Math.round(Math.min(100, Math.max(0, alvo.current)))),
    );
    acordar.current();
  };
  const arrastando = useRef(false);

  return (
    <section id="inicio" data-secao="inicio" className="hero" ref={trilho}>
      <div
        ref={palco}
        className="palco"
        onPointerDown={(e) => {
          const t = e.target as Element;
          if (e.button !== 0 || t.closest("a")) return;
          if (e.pointerType !== "mouse" && !t.closest(".pega")) return;
          arrastando.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          e.currentTarget.dataset["arrasta"] = "";
          mover(e.clientX);
        }}
        onPointerMove={(e) => arrastando.current && mover(e.clientX)}
        onPointerUp={(e) => {
          arrastando.current = false;
          delete e.currentTarget.dataset["arrasta"];
        }}
        onPointerCancel={(e) => {
          arrastando.current = false;
          delete e.currentTarget.dataset["arrasta"];
        }}
      >
        <div className="mundo mundo-vivo">
          <div className="faixa hero-grade">
            <Texto />
            <Cena />
          </div>
        </div>
        <div ref={papel} className="mundo mundo-papel">
          <div className="faixa hero-grade" aria-hidden="true">
            <Texto copia />
            <Cena rascunho />
          </div>
        </div>
        <canvas ref={tela} className="descarga" aria-hidden="true" />
        <button
          ref={pega}
          type="button"
          className="pega"
          role="slider"
          aria-label="Comparar rascunho e sistema"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={REPOUSO}
          onKeyDown={(e) => {
            const passo = { ArrowLeft: -6, ArrowRight: 6, Home: -200, End: 200 }[e.key];
            if (!passo) return;
            e.preventDefault();
            const r = palco.current!.getBoundingClientRect();
            mover(r.left + ((alvo.current + passo) / 100) * r.width);
          }}
        >
          <MoveHorizontal aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
