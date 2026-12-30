import dashboard from "@/assets/telas/carnegie-dashboard.webp";
import projetos from "@/assets/telas/carnegie-projetos.webp";
import sinapi from "@/assets/telas/carnegie-sinapi.webp";
import estoque from "@/assets/telas/mechup-estoque.webp";
import inicio from "@/assets/telas/mechup-inicio.webp";
import ordens from "@/assets/telas/mechup-ordens.webp";

/**
 * Prints usados no palco 3D. Para trocar uma tela, substitua o arquivo em
 * src/assets/telas mantendo a proporção: celular 720x1600, notebook 1552x873.
 */
export const SISTEMAS = [
  {
    id: "mechup",
    nome: "MechUp",
    cor: "roxo",
    frase: "A oficina inteira no bolso do dono.",
    acao: "Quero conhecer o MechUp",
    telas: [
      {
        img: inicio,
        titulo: "O dia num olhar",
        texto: "Caixa, adiantamentos, o que falta receber e os próximos serviços.",
      },
      {
        img: ordens,
        titulo: "Ordem de serviço sem papel",
        texto: "Status, placa, cliente e pagamento em cada ordem.",
      },
      {
        img: estoque,
        titulo: "Estoque que avisa",
        texto: "Entrada e saída por peça, com alerta quando está acabando.",
      },
    ],
  },
  {
    id: "carnegie",
    nome: "Carnegie",
    cor: "azul",
    frase: "A obra inteira na tela do escritório.",
    acao: "Quero conhecer o Carnegie",
    telas: [
      {
        img: dashboard,
        titulo: "Orçamentos e obras juntos",
        texto: "Quanto foi orçado, quanto virou obra e em que pé está.",
      },
      {
        img: sinapi,
        titulo: "Preço de referência na mão",
        texto: "Catálogo SINAPI dentro do sistema, pronto para ir ao estoque.",
      },
      {
        img: projetos,
        titulo: "Cada projeto no seu lugar",
        texto: "Orçamento, cliente, planta e andamento ligados à mesma obra.",
      },
    ],
  },
] as const;

/** Trechos da rolagem (0 a 1) em que cada tela fica em destaque. */
export const PARADAS = [
  [0.17, 0.27, 0.37],
  [0.66, 0.77, 0.88],
] as const;
/** Meio da troca do celular para o notebook. */
export const TROCA = 0.5;
