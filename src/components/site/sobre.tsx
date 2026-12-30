import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useRef } from "react";

import traco from "@/assets/tupa/emblema-traco.webp";
import { useCorDaSecao, type MudarCor } from "@/components/site/cor";
import { Anel } from "@/components/site/grafismo";
import { Titulo } from "@/components/site/titulo";
import { useEntrada } from "@/components/site/use-entrada";

const TEXTO =
  "Muita empresa boa ainda vive de caderno, planilha e memória. A Tupã Solutions entra na rotina, entende onde o tempo e o dinheiro escapam e transforma isso em um sistema simples de\u00a0usar.";
const PALAVRAS = TEXTO.split(" ");
const DESTAQUES = new Set(["Tupã", "Solutions", "dinheiro", "transforma", "sistema"]);
const destaque = (palavra: string) => (DESTAQUES.has(palavra) ? "destaque" : undefined);

const OBJETIVOS = [
  ["Tirar o negócio da cabeça do dono", "Informação no sistema, à\u00a0mão de quem precisa dela."],
  ["Fazer o que a equipe usa de verdade", "Tela clara, no celular e no computador."],
  ["Crescer junto com o cliente", "O sistema muda quando o negócio muda."],
] as const;

function Palavra({ texto, i, p }: { texto: string; i: number; p: MotionValue<number> }) {
  const n = PALAVRAS.length;
  const opacity = useTransform(p, [i / n, Math.min(1, (i + 4) / n)], [0.2, 1]);
  return (
    <motion.span className={destaque(texto)} style={{ opacity }}>
      {texto}{" "}
    </motion.span>
  );
}

export function Sobre({ mudar }: { mudar: MudarCor }) {
  const secao = useCorDaSecao<HTMLElement>("verde", mudar);
  const abertura = useRef<HTMLDivElement>(null);
  const texto = useRef<HTMLParagraphElement>(null);
  const lista = useEntrada<HTMLUListElement>();
  const calmo = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: texto,
    offset: ["start 0.82", "end 0.45"],
  });
  // O emblema nasce pequeno no meio da tela, chega perto, recua para trás do texto
  // e se apaga na saída. É ele que marca onde o Sobre começa e termina.
  const { scrollYProgress: chegada } = useScroll({
    target: abertura,
    offset: ["start 0.75", "end 0.25"],
  });
  const { scrollYProgress: saida } = useScroll({
    target: secao,
    offset: ["end 1.08", "end 0.72"],
  });
  const { scrollYProgress: passagem } = useScroll({
    target: secao,
    offset: ["start end", "end start"],
  });
  const brilho = useTransform(chegada, [0, 0.42, 0.56, 0.86], [0, 0.46, 0.46, 0.12]);
  const opacity = useTransform(() => brilho.get() * (1 - saida.get()));
  const perto = useTransform(chegada, [0, 0.54, 1], [0.25, 0.94, 1]);
  const scale = useSpring(
    useTransform(() => perto.get() + saida.get() * 0.12),
    { stiffness: 90, damping: 24 },
  );
  const rotate = useSpring(useTransform(passagem, [0, 1], [-70, 70]), {
    stiffness: 60,
    damping: 20,
  });
  return (
    <section data-secao="sobre" className="sobre" ref={secao}>
      <div className="sobre-palco" aria-hidden="true">
        <motion.div className="sobre-emblema" style={calmo ? {} : { opacity, scale }}>
          <motion.div className="sobre-anel" style={calmo ? {} : { rotate }}>
            <Anel />
          </motion.div>
          <div className="sobre-traco" style={{ maskImage: `url(${traco})` }} />
        </motion.div>
      </div>
      <div className="sobre-abertura" ref={abertura} />
      <div id="sobre" className="faixa sobre-miolo">
        <p className="sobre-marca">Sobre a Tupã Solutions</p>
        <Titulo texto="Sistema bom também é para negócio pequeno." />
        <p className="sobre-texto" ref={texto}>
          {calmo
            ? PALAVRAS.map((t, i) => (
                <span key={`${t}${i}`} className={destaque(t)}>
                  {t}{" "}
                </span>
              ))
            : PALAVRAS.map((t, i) => (
                <Palavra key={`${t}${i}`} texto={t} i={i} p={scrollYProgress} />
              ))}
        </p>
        <ul className="objetivos entra" ref={lista}>
          {OBJETIVOS.map(([titulo, apoio]) => (
            <li key={titulo}>
              <h3>{titulo}</h3>
              <p>{apoio}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
