import { useEffect, useRef } from "react";

/**
 * Marca o elemento com data-entrada="espera" quando ele ainda está fora da tela
 * e "pronto" quando entra. Sem JavaScript, o conteúdo fica visível normalmente.
 */
export function useEntrada<T extends HTMLElement>(margem = "0px 0px -22% 0px") {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.8) return;
    el.dataset["entrada"] = "espera";
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        el.dataset["entrada"] = "pronto";
        io.disconnect();
      },
      { rootMargin: margem },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [margem]);
  return ref;
}
