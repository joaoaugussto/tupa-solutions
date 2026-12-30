import {
  Barcode,
  BellRing,
  Calculator,
  ClipboardList,
  FileCheck2,
  FileInput,
  ShieldCheck,
  Users,
  Wallet,
} from "lucide-react";

import LogoLoop from "@/components/reactbits/LogoLoop";

const FUNCOES = [
  [ClipboardList, "Ordem de serviço"],
  [Calculator, "Orçamento com BDI"],
  [FileInput, "Importação de NF-e"],
  [Barcode, "Código de barras"],
  [Wallet, "Caixa e adiantamento"],
  [Users, "Ponto e folha"],
  [BellRing, "Alerta de estoque"],
  [FileCheck2, "Contratos"],
  [ShieldCheck, "Acesso por cargo"],
] as const;

const ITENS = FUNCOES.map(([Icone, nome]) => ({
  title: nome,
  node: (
    <span className="funcao">
      <Icone aria-hidden="true" />
      {nome}
    </span>
  ),
}));

export function Funcoes() {
  return (
    <div className="funcoes">
      <LogoLoop
        logos={ITENS}
        speed={48}
        gap={52}
        logoHeight={20}
        hoverSpeed={10}
        ariaLabel="O que os nossos sistemas já fazem"
      />
    </div>
  );
}
