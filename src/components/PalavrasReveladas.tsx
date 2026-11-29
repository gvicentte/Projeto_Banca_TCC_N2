import type { CSSProperties } from 'react';

interface PalavrasReveladasProps {
  linhas: string[];
  atrasoInicial?: number;
  intervalo?: number;
  className?: string;
}

export default function PalavrasReveladas({
  linhas,
  atrasoInicial = 0,
  intervalo = 0.09,
  className = '',
}: PalavrasReveladasProps) {
  let indice = 0;

  return (
    <span className={className} aria-label={linhas.join(' ')}>
      {linhas.map((linha, i) => (
        <span key={i} className="d-block" aria-hidden="true">
          {linha.split(' ').map((palavra, j, palavras) => {
            const atraso: CSSProperties = { animationDelay: `${atrasoInicial + indice++ * intervalo}s` };
            return (
              <span key={j}>
                <span className="palavra-revelada" style={atraso}>
                  {palavra}
                </span>
                {j < palavras.length - 1 && ' '}
              </span>
            );
          })}
        </span>
      ))}
    </span>
  );
}
