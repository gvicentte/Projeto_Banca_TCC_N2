import { useEffect, useRef, type FocusEvent, type PointerEvent, type ReactNode } from 'react';

interface CartaoEspelhadoProps {
  children: ReactNode;
  className?: string;
  inclinacaoMaxima?: number;
  aoMudarAtividade?: (ativo: boolean) => void;
}

const PROPRIEDADES = ['--mx', '--my', '--rx', '--ry'];

function permiteMovimento(): boolean {
  return window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches;
}

export default function CartaoEspelhado({
  children,
  className = '',
  inclinacaoMaxima = 4,
  aoMudarAtividade,
}: CartaoEspelhadoProps) {
  const cartaoRef = useRef<HTMLDivElement>(null);
  const quadroRef = useRef(0);
  const sobMouseRef = useRef(false);
  const comFocoRef = useRef(false);

  useEffect(() => () => cancelAnimationFrame(quadroRef.current), []);

  const avisar = () => aoMudarAtividade?.(sobMouseRef.current || comFocoRef.current);

  const entrar = () => {
    sobMouseRef.current = true;
    avisar();
  };

  const focar = () => {
    comFocoRef.current = true;
    avisar();
  };

  const desfocar = (e: FocusEvent<HTMLDivElement>) => {
    if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
    comFocoRef.current = false;
    avisar();
  };

  const mover = (e: PointerEvent<HTMLDivElement>) => {
    const cartao = cartaoRef.current;
    if (!cartao || !permiteMovimento()) return;
    const area = cartao.getBoundingClientRect();
    const x = (e.clientX - area.left) / area.width;
    const y = (e.clientY - area.top) / area.height;

    cancelAnimationFrame(quadroRef.current);
    quadroRef.current = requestAnimationFrame(() => {
      cartao.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
      cartao.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
      cartao.style.setProperty('--ry', `${((x - 0.5) * 2 * inclinacaoMaxima).toFixed(2)}deg`);
      cartao.style.setProperty('--rx', `${((0.5 - y) * 2 * inclinacaoMaxima).toFixed(2)}deg`);
    });
  };

  const sair = () => {
    const cartao = cartaoRef.current;
    cancelAnimationFrame(quadroRef.current);
    if (cartao) PROPRIEDADES.forEach((p) => cartao.style.removeProperty(p));
    sobMouseRef.current = false;
    avisar();
  };

  return (
    <div className="cartao-entrada">
      <div
        ref={cartaoRef}
        className={`cartao-espelhado ${className}`}
        onPointerEnter={entrar}
        onPointerMove={mover}
        onPointerLeave={sair}
        onFocus={focar}
        onBlur={desfocar}
      >
        {children}
      </div>
    </div>
  );
}
