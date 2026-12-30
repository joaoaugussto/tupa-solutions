import BlurText from "@/components/reactbits/BlurText";

/** O BlurText desenha um <p>, então o papel de título vai no elemento de fora. */
export function Titulo({ texto, className = "" }: { texto: string; className?: string }) {
  return (
    <div role="heading" aria-level={2} className={`titulo ${className}`}>
      <BlurText text={texto} animateBy="words" delay={70} direction="bottom" blur={14} />
    </div>
  );
}
