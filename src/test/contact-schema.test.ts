import { describe, expect, it } from "vitest";

import { contactSchema } from "@/lib/contact-schema";
import { digitos, formatarTelefone, telefoneValido } from "@/lib/telefone";

const base = {
  name: "João",
  phone: "(17) 99999-1234",
  message: "Preciso de um sistema para minha empresa.",
};

describe("Contato", () => {
  it("aceita uma mensagem completa e guarda só os números do WhatsApp", () => {
    const r = contactSchema.safeParse(base);
    expect(r.success && r.data.phone).toBe("17999991234");
  });
  it.each(["", "9999-1234", "(00) 99999-1234", "(17) 89999-1234", "abc"])(
    "rejeita o telefone %s",
    (phone) => expect(contactSchema.safeParse({ ...base, phone }).success).toBe(false),
  );
  it("rejeita mensagem vazia", () => {
    expect(contactSchema.safeParse({ ...base, message: "" }).success).toBe(false);
  });
});

describe("Telefone", () => {
  it("formata enquanto digita", () => {
    expect(
      ["1", "17", "179", "1799999", "1733331234", "17999991234"].map(formatarTelefone),
    ).toEqual(["1", "17", "(17) 9", "(17) 9999-9", "(17) 3333-1234", "(17) 99999-1234"]);
  });
  it("aceita número colado com +55", () => {
    expect(digitos("+55 17 99999-1234")).toBe("17999991234");
    expect(telefoneValido("+55 (17) 3333-1234")).toBe(true);
  });
});
