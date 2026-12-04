interface LogoProps {
  tamanho?: number;
  comNome?: boolean;
  className?: string;
}

export default function Logo({ tamanho = 32, comNome = true, className = '' }: LogoProps) {
  return (
    <span className={`logo ${className}`}>
      <svg width={tamanho} height={tamanho} viewBox="0 0 32 32" aria-hidden="true" className="logo-mark">
        <rect x="1" y="1" width="30" height="30" rx="8" className="logo-mark-bg" />
        <rect x="8" y="9" width="16" height="3" rx="1.5" className="logo-mark-accent" />
        <rect x="8" y="15" width="11" height="3" rx="1.5" className="logo-mark-line" />
        <rect x="8" y="21" width="16" height="3" rx="1.5" className="logo-mark-line logo-mark-line-soft" />
      </svg>
      {comNome && (
        <span className="logo-nome">
          Ver<span className="logo-nome-destaque">edito</span>
        </span>
      )}
    </span>
  );
}
