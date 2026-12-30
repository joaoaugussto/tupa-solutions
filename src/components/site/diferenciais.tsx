import { Gauge, PencilRuler, RefreshCw } from "lucide-react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { useRef } from "react";

import emblema from "@/assets/tupa/emblema.webp";
import BorderGlow from "@/components/reactbits/BorderGlow";
import { Anel } from "@/components/site/grafismo";
import { useCorDaSecao, type MudarCor } from "@/components/site/cor";
import { Titulo } from "@/components/site/titulo";

const ITENS = [
  {
    Icone: PencilRuler,
    titulo: "Sob medida",
    texto:
      "O sistema se encaixa na sua rotina. Você não muda o jeito de trabalhar para caber nele.",
  },
  {
    Icone: Gauge,
    titulo: "Tecnologia atual",
    texto: "Roda no navegador e no celular, com acesso por cargo e registro de quem fez o quê.",
  },
  {
    Icone: RefreshCw,
    titulo: "Acompanhamento contínuo",
    texto:
      "Depois da entrega, a gente continua: ajuste, melhoria e integração conforme você cresce.",
  },
];

export function Diferenciais({ mudar }: { mudar: MudarCor }) {
  const ref = useCorDaSecao<HTMLElement>("verde", mudar);
  const area = useRef<HTMLDivElement>(null);
  const calmo = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: area, offset: ["start end", "end start"] });
  const giro = useSpring(useTransform(scrollYProgress, [0, 1], [-70, 70]), {
    stiffness: 60,
    damping: 20,
  });

  return (
    <section id="diferenciais" data-secao="diferenciais" className="diferenciais" ref={ref}>
      <div className="faixa">
        <Titulo texto="A gente não entrega e some." />
        <div className="nucleo" ref={area}>
          <div className="nucleo-emblema">
            <motion.div className="nucleo-anel" style={calmo ? {} : { rotate: giro }}>
              <Anel />
            </motion.div>
            <img
              src={emblema}
              width="300"
              height="300"
              alt="Emblema da Tupã Solutions"
              loading="lazy"
            />
          </div>
          <svg
            className="nucleo-fios"
            viewBox="0 0 200 600"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {["M0 300 C90 300 90 100 200 100", "M0 300 H200", "M0 300 C90 300 90 500 200 500"].map(
              (d, i) => (
                <g key={d}>
                  <path d={d} />
                  <path
                    d={d}
                    className="pulso"
                    pathLength={100}
                    style={{ animationDelay: `${i * -1.1}s` }}
                  />
                </g>
              ),
            )}
          </svg>
          <div className="nucleo-itens">
            {ITENS.map(({ Icone, titulo, texto }) => (
              <BorderGlow
                key={titulo}
                backgroundColor="#06160f"
                borderRadius={18}
                glowRadius={34}
                glowColor="36 100 60"
                colors={["#ff9a1a", "#22d27c", "#0e7a48"]}
                fillOpacity={0.25}
              >
                <div className="item">
                  <Icone aria-hidden="true" />
                  <div>
                    <h3>{titulo}</h3>
                    <p>{texto}</p>
                  </div>
                </div>
              </BorderGlow>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
