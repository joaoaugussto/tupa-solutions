import { Boxes, CarFront, LayoutDashboard, Settings, Users, Wallet, Wrench } from "lucide-react";
import { motion } from "motion/react";

import { reais } from "@/lib/site";

export type DadosPainel = { abertas: number; concluidas: number; caixa: number };

const HISTORICO = [38, 62, 51, 84, 73];
const X = [0, 100, 200, 300, 400, 500];

function curva(valores: number[]) {
  const y = valores.map((v) => 140 - v);
  return y
    .map((v, i) => {
      if (i === 0) return `M${X[0]} ${v}`;
      const meio = (X[i - 1]! + X[i]!) / 2;
      return `C${meio} ${y[i - 1]} ${meio} ${v} ${X[i]} ${v}`;
    })
    .join(" ");
}

const MENU = [LayoutDashboard, Wrench, Users, CarFront, Boxes, Wallet, Settings];

/**
 * Painel do MechUp com dados de exemplo. O mesmo desenho serve para o sistema
 * vivo e para a gravura do lado do rascunho: só o CSS muda.
 */
export function Painel({
  dados = { abertas: 12, concluidas: 36, caixa: 8240 },
  rascunho = false,
}: {
  dados?: DadosPainel;
  rascunho?: boolean;
}) {
  const ponto = Math.min(118, 58 + (dados.caixa / 9000) * 58);
  const linha = curva([...HISTORICO, ponto]);
  const mola = { type: "spring" as const, stiffness: 120, damping: 18 };
  return (
    <div className="painel-caixa">
      <div className={rascunho ? "painel painel-rascunho" : "painel"}>
        <div className="painel-menu">
          {MENU.map((Icone, i) => (
            <span key={i} className={i === 0 ? "ativo" : undefined}>
              <Icone />
            </span>
          ))}
        </div>
        <div className="painel-corpo">
          <div className="painel-topo">
            <strong>Visão geral</strong>
            <span>Dados de exemplo</span>
          </div>
          <div className="painel-numeros">
            <div>
              <span>Em aberto</span>
              <b key={dados.abertas}>{dados.abertas}</b>
            </div>
            <div className="destaque">
              <span>Caixa</span>
              <b key={dados.caixa}>{reais(dados.caixa)}</b>
            </div>
            <div>
              <span>Concluídas</span>
              <b key={dados.concluidas}>{dados.concluidas}</b>
            </div>
          </div>
          <div className="painel-grafico">
            <span>Movimento da oficina</span>
            <svg viewBox="0 0 512 150" preserveAspectRatio="none" aria-hidden="true">
              {[30, 65, 100].map((y) => (
                <line key={y} x1="0" x2="512" y1={y} y2={y} />
              ))}
              {!rascunho && (
                <motion.path
                  className="area"
                  initial={false}
                  animate={{ d: `${linha} L500 150 L0 150 Z` }}
                  transition={mola}
                />
              )}
              <motion.path
                className="linha"
                initial={false}
                animate={{ d: linha }}
                transition={mola}
              />
            </svg>
            <motion.i
              initial={false}
              animate={{ top: `${((140 - ponto) / 150) * 100}%` }}
              transition={mola}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
