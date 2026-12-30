import Lenis from "lenis";

let lenis: Lenis | null = null;

export function ligarRolagem() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  const nova = new Lenis({ lerp: 0.1, anchors: { offset: -90 }, autoRaf: true });
  lenis = nova;
  return () => {
    nova.destroy();
    lenis = null;
  };
}

export function rolarPara(y: number) {
  if (lenis) lenis.scrollTo(y, { duration: 1.1 });
  else window.scrollTo(0, y);
}
