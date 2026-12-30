# Tupã Tech

Site da Tupã Tech: hero, sobre, vitrine 3D dos sistemas, diferenciais e contato.

## Rodar no computador

Precisa do [Bun](https://bun.sh).

```sh
bun install
bun run dev
```

## Antes de enviar

```sh
bun run lint
bun run test
bun run build
```

O build gera o site pronto em `dist/client`. A hospedagem (Netlify ou Vercel) roda isso sozinha a cada envio para `main`.

## Download dos apps

`/services.html` é a página em que os clientes baixam o MechUp e o EstoqueMax. Para atualizar um app, troque o arquivo em `apps` mantendo o nome. O link `/assets/apk/...` do site leva para ele no GitHub, então o repositório precisa continuar público.
