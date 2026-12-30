// Anel de grafismos do emblema, redesenhado em vetor.
const ANEL = Array.from({ length: 24 }, (_, i) => ({ giro: i * 15, cheio: i % 2 === 0 }));

export function Anel() {
  return (
    <svg viewBox="-250 -250 500 500" aria-hidden="true">
      {ANEL.map(({ giro, cheio }) => (
        <g key={giro} transform={`rotate(${giro}) translate(0 -214)`}>
          {cheio ? (
            <path d="M0 -22 L17 12 L-17 12 Z M0 -4 L6 6 L-6 6 Z" />
          ) : (
            <path d="M-17 -4 L0 -20 L17 -4 M-17 6 L0 -10 L17 6 M-17 16 L0 0 L17 16" />
          )}
        </g>
      ))}
    </svg>
  );
}
