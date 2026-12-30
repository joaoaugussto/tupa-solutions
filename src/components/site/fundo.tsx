import { animate } from "motion/react";
import { useEffect, useRef, useState } from "react";

import Threads from "@/components/reactbits/Threads";
import type { Cor } from "@/components/site/cor";

type Rgb = [number, number, number];
const FIOS: Record<Cor, [Rgb, Rgb]> = {
  verde: [
    [0.09, 0.62, 0.37],
    [0.18, 0.92, 0.58],
  ],
  roxo: [
    [0.42, 0.24, 0.82],
    [0.74, 0.52, 1],
  ],
  azul: [
    [0.12, 0.38, 0.86],
    [0.4, 0.72, 1],
  ],
};
const mistura = (a: Rgb, b: Rgb, t: number) => a.map((v, i) => v + (b[i]! - v) * t) as Rgb;

/** Um único canvas fixo para a página toda. Os fios mudam de cor conforme a seção. */
export function Fundo({ cor }: { cor: Cor }) {
  const [tons, setTons] = useState(FIOS.verde);
  const [fios, setFios] = useState(64);
  useEffect(() => {
    // Menos fios em tela pequena: mesma cara, metade do trabalho.
    if (window.innerWidth < 860) setFios(34);
  }, []);
  const atual = useRef(tons);
  useEffect(() => {
    const de = atual.current;
    const para = FIOS[cor];
    const anim = animate(0, 1, {
      duration: 1.1,
      ease: [0.3, 0, 0.2, 1],
      onUpdate: (t) => {
        atual.current = [mistura(de[0], para[0], t), mistura(de[1], para[1], t)];
        setTons(atual.current);
      },
    });
    return () => anim.stop();
  }, [cor]);

  return (
    <div className="fundo" aria-hidden="true">
      <Threads
        color={tons[0]}
        accentColor={tons[1]}
        lineCount={fios}
        amplitude={1.9}
        speed={0.45}
        thickness={0.6}
        brightness={1.25}
        enableMouseInteraction
      />
    </div>
  );
}
