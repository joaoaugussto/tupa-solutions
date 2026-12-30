# Tupã Solutions: site

- TanStack Start com React 19, gerado como páginas estáticas. Não há servidor nem banco.
- O formulário de contato monta a mensagem e abre o WhatsApp da Tupã Solutions (`src/lib/site.ts`).
- O visual fica em `src/site.css`, com os tokens em `src/styles.css`.
- Componentes copiados do React Bits ficam em `src/components/reactbits`.
- Hospedagem: Cloudflare Pages (projeto `tupasolutions`), com as regras em `public/_redirects` e `public/_headers`. Segredos nunca entram no repositório.
- `public/services.html` e `public/assets/{css,js,images}` são a página antiga de download dos apps. Clientes usam esses endereços: não mover.
- Os APKs ficam em `apps`, fora do build, e saem por redirecionamento de `/assets/apk/*`.
