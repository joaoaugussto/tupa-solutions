import { Check, Mail, MessageCircle } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";

import { useCorDaSecao, type MudarCor } from "@/components/site/cor";
import { Titulo } from "@/components/site/titulo";
import { contactSchema } from "@/lib/contact-schema";
import { EMAIL, whatsapp } from "@/lib/site";
import { formatarTelefone } from "@/lib/telefone";

export function Contato({ mudar }: { mudar: MudarCor }) {
  const ref = useCorDaSecao<HTMLElement>("verde", mudar);
  const [pronto, setPronto] = useState(false);
  const [erro, setErro] = useState("");
  const [telefone, setTelefone] = useState("");
  const [conversa, setConversa] = useState("");
  useEffect(() => setPronto(true), []);

  function aoEnviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const dados = contactSchema.safeParse({
      name: f.get("name"),
      phone: telefone,
      message: f.get("message"),
    });
    if (!dados.success) {
      setErro(dados.error.issues[0]?.message ?? "Confira os campos.");
      return;
    }
    setErro("");
    // Sem servidor: a mensagem segue pelo WhatsApp da própria pessoa, já escrita.
    const link = whatsapp(
      `Oi! Sou ${dados.data.name} e vim pelo site da Tupã Solutions.\n\n${dados.data.message}\n\nMeu WhatsApp: ${telefone}`,
    );
    setConversa(link);
    const aba = window.open(link, "_blank");
    if (aba) aba.opener = null;
  }

  const cartao = (
    <div className="cartao">
      <AnimatePresence mode="wait" initial={false}>
        {conversa ? (
          <motion.div
            key="ok"
            className="recebido"
            role="status"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <span>
              <Check aria-hidden="true" />
            </span>
            <h3>Falta só enviar no WhatsApp</h3>
            <p>
              Sua mensagem já está escrita na conversa com a Tupã Solutions. Aperte enviar por lá.
            </p>
            <a className="botao botao-ambar" href={conversa} target="_blank" rel="noreferrer">
              Abrir o WhatsApp
            </a>
            <button
              type="button"
              className="botao botao-linha"
              onClick={() => {
                setConversa("");
                setTelefone("");
              }}
            >
              Escrever outra mensagem
            </button>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            onSubmit={aoEnviar}
            onChange={() => setErro("")}
            noValidate
            exit={{ opacity: 0, y: -16 }}
          >
            <label>
              Seu nome
              <input name="name" autoComplete="name" maxLength={100} />
            </label>
            <label>
              Seu WhatsApp
              <input
                name="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel-national"
                placeholder="(17) 99999-9999"
                value={telefone}
                onChange={(e) => setTelefone(formatarTelefone(e.target.value))}
              />
            </label>
            <label className="inteiro">
              O que você precisa resolver
              <textarea
                name="message"
                rows={5}
                maxLength={1500}
                placeholder="Ex.: controlo os serviços da oficina numa planilha e perco o que já foi pago"
              />
            </label>
            {erro && (
              <p role="alert" className="erro">
                {erro}
              </p>
            )}
            <button type="submit" className="botao botao-ambar inteiro" disabled={!pronto}>
              Enviar pelo WhatsApp
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );

  return (
    <section id="contato" data-secao="contato" className="contato" ref={ref}>
      <div className="faixa contato-grade">
        <div>
          <Titulo texto="Conta o que você precisa." />
          <p>
            Pode ser uma ideia solta ou um problema que se repete todo dia. A gente responde dizendo
            se dá para resolver e por onde começar.
          </p>
          <ul>
            <li>
              <a
                href={whatsapp(
                  "Oi! Vim pelo site da Tupã Solutions e quero conversar sobre um sistema.",
                )}
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle aria-hidden="true" />
                Chamar no WhatsApp
              </a>
            </li>
            <li>
              <a href={`mailto:${EMAIL}`}>
                <Mail aria-hidden="true" />
                {EMAIL}
              </a>
            </li>
          </ul>
        </div>
        {cartao}
      </div>
    </section>
  );
}
