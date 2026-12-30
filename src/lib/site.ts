/** Dados públicos da Tupã Solutions usados em mais de um lugar do site. */
export const EMAIL = "tupatech2@gmail.com";
export const INSTAGRAM = "https://www.instagram.com/tupasolutions";
export const WHATSAPP_NUMERO = "5517996753028";

/** Endereço público do site, definido no vite.config.ts. */
export const SITE_URL: string = String(import.meta.env["VITE_SITE_URL"]).replace(/\/$/, "");

export const whatsapp = (texto: string) =>
  `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(texto)}`;

export const reais = (valor: number, centavos = false) =>
  valor
    .toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
      minimumFractionDigits: centavos ? 2 : 0,
      maximumFractionDigits: centavos ? 2 : 0,
    })
    .replace(/\u00a0/g, " ");
