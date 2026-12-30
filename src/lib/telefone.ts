/** Guarda só os números, sem o 55 de quem cola o telefone com código do país. */
export function digitos(valor: string) {
  const n = valor.replace(/\D/g, "");
  return (n.length > 11 && n.startsWith("55") ? n.slice(2) : n).slice(0, 11);
}

/** (17) 99999-9999 ou (17) 3333-3333, formatando enquanto a pessoa digita. */
export function formatarTelefone(valor: string) {
  const n = digitos(valor);
  if (n.length <= 2) return n;
  const corte = n.length > 10 ? 7 : 6;
  const inicio = `(${n.slice(0, 2)}) ${n.slice(2, corte)}`;
  return n.length > corte ? `${inicio}-${n.slice(corte)}` : inicio;
}

/** DDD válido e 10 ou 11 dígitos; com 11, precisa começar com 9 depois do DDD. */
export function telefoneValido(valor: string) {
  return /^[1-9][1-9](9\d{8}|[2-9]\d{7})$/.test(digitos(valor));
}
