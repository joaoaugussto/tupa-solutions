import { useEffect, useRef } from "react";

export type Cor = "verde" | "roxo" | "azul";
export type MudarCor = (cor: Cor) => void;

/** Avisa a cor do ambiente quando o elemento cruza o meio da tela. */
export function useCorDaSecao<T extends HTMLElement>(cor: Cor, mudar: MudarCor) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e?.isIntersecting && mudar(cor), {
      rootMargin: "-45% 0px -45% 0px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, [cor, mudar]);
  return ref;
}
