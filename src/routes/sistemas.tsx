import { createFileRoute, redirect } from "@tanstack/react-router";

// O portfólio do QR code ainda vai ser definido. Até lá, o endereço leva à seção da página inicial.
export const Route = createFileRoute("/sistemas")({
  beforeLoad: () => {
    throw redirect({ to: "/", hash: "sistemas" });
  },
});
