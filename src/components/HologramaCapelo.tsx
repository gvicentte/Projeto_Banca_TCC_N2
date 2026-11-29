interface HologramaCapeloProps {
  ativo: boolean;
}

const CENTRO_SOL = { x: 278, y: 300 };
const RAIO_SOL = 58;

const raios = Array.from({ length: 11 }, (_, i) => {
  const angulo = (Math.PI * (196 + i * 14.8)) / 180;
  const inicio = RAIO_SOL + 14;
  const fim = inicio + (i % 2 === 0 ? 46 : 30);
  return {
    x1: CENTRO_SOL.x + Math.cos(angulo) * inicio,
    y1: CENTRO_SOL.y + Math.sin(angulo) * inicio,
    x2: CENTRO_SOL.x + Math.cos(angulo) * fim,
    y2: CENTRO_SOL.y + Math.sin(angulo) * fim,
  };
});

const reflexos = [
  { y: 314, x1: 210, x2: 346, opacidade: 0.7 },
  { y: 326, x1: 228, x2: 328, opacidade: 0.5 },
  { y: 337, x1: 246, x2: 310, opacidade: 0.32 },
  { y: 347, x1: 262, x2: 294, opacidade: 0.2 },
];

function Desenho({ traco }: { traco: string }) {
  return (
    <g fill="none" stroke={traco} strokeLinecap="round" strokeLinejoin="round">
      <path d="M170 70 L290 118 L170 166 L50 118 Z" strokeWidth="3" />
      <path d="M170 82 L262 118 L170 154 L78 118 Z" strokeWidth="1" opacity="0.45" />
      <path d="M110 140 L110 182 Q170 212 230 182 L230 140" strokeWidth="3" />
      <path d="M118 186 Q170 206 222 186" strokeWidth="1" opacity="0.4" />
      <circle cx="170" cy="118" r="5" strokeWidth="2.5" />
      <path d="M174 119 Q232 128 278 124 L278 200" strokeWidth="2.5" />
      <path
        d="M278 200 L270 230 M278 200 L274 232 M278 200 L278 233 M278 200 L282 232 M278 200 L286 230"
        strokeWidth="1.8"
      />
      <circle cx="278" cy="238" r="1.6" strokeWidth="2" />

      <path
        d={`M${CENTRO_SOL.x - RAIO_SOL} ${CENTRO_SOL.y} A${RAIO_SOL} ${RAIO_SOL} 0 0 1 ${CENTRO_SOL.x + RAIO_SOL} ${CENTRO_SOL.y}`}
        strokeWidth="3"
      />
      <path
        d={`M${CENTRO_SOL.x - RAIO_SOL + 16} ${CENTRO_SOL.y} A${RAIO_SOL - 16} ${RAIO_SOL - 16} 0 0 1 ${CENTRO_SOL.x + RAIO_SOL - 16} ${CENTRO_SOL.y}`}
        strokeWidth="1.2"
        opacity="0.5"
      />
      {raios.map((r, i) => (
        <line key={i} x1={r.x1} y1={r.y1} x2={r.x2} y2={r.y2} strokeWidth={i % 2 === 0 ? 2.4 : 1.6} />
      ))}

      <line x1="0" y1="300" x2="400" y2="300" strokeWidth="2.4" />
      {reflexos.map((r) => (
        <line key={r.y} x1={r.x1} y1={r.y} x2={r.x2} y2={r.y} strokeWidth="1.6" opacity={r.opacidade} />
      ))}
    </g>
  );
}

export default function HologramaCapelo({ ativo }: HologramaCapeloProps) {
  return (
    <div className={`holograma ${ativo ? 'holograma-ativo' : ''}`} aria-hidden="true">
      <div className="holograma-veu" />
      <div className="holograma-grade" />

      <div className="holograma-paralaxe">
        <div className="holograma-projecao">
          <svg viewBox="0 0 400 400" className="holograma-svg holograma-canal holograma-canal-ciano">
            <Desenho traco="#7fd6dc" />
          </svg>
          <svg viewBox="0 0 400 400" className="holograma-svg holograma-canal holograma-canal-ambar">
            <Desenho traco="#f0a640" />
          </svg>
          <svg viewBox="0 0 400 400" className="holograma-svg holograma-principal">
            <defs>
              <linearGradient id="holograma-furta-cor" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#f6d58f" />
                <stop offset="35%" stopColor="#d9952b" />
                <stop offset="60%" stopColor="#bfe3e6" />
                <stop offset="100%" stopColor="#f3eee0" />
                <animateTransform
                  attributeName="gradientTransform"
                  type="rotate"
                  from="0 0.5 0.5"
                  to="360 0.5 0.5"
                  dur="9s"
                  repeatCount="indefinite"
                />
              </linearGradient>
              <radialGradient id="holograma-brilho-sol" cx="0.5" cy="0.5" r="0.5">
                <stop offset="0%" stopColor="#f0a640" stopOpacity="0.5" />
                <stop offset="45%" stopColor="#f0a640" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#f0a640" stopOpacity="0" />
              </radialGradient>
            </defs>
            <ellipse
              cx={CENTRO_SOL.x}
              cy={CENTRO_SOL.y - 6}
              rx="150"
              ry="110"
              fill="url(#holograma-brilho-sol)"
              className="holograma-aura"
            />
            <Desenho traco="url(#holograma-furta-cor)" />
          </svg>
        </div>
      </div>

      <div className="holograma-varredura" />
      <div className="holograma-faixa" />
    </div>
  );
}
