import { z } from "zod";

import { digitos, telefoneValido } from "@/lib/telefone";

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Informe seu nome.").max(100),
  phone: z
    .string()
    .refine(telefoneValido, "Informe um WhatsApp com DDD, como (17) 99999-9999.")
    .transform(digitos),
  message: z
    .string()
    .trim()
    .min(10, "Conte um pouco mais sobre o que você precisa.")
    .max(1500, "Resuma em até 1.500 letras. O resto a gente conversa."),
});
