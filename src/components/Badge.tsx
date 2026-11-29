import type { ReactNode } from 'react';

export type BadgeVariant =
  | 'primary'
  | 'secondary'
  | 'success'
  | 'danger'
  | 'warning'
  | 'info'
  | 'light'
  | 'dark'
  | 'apto-banca'
  | 'solicitada'
  | 'confirmada'
  | 'realizada'
  | 'cancelada'
  | 'rejeitado'
  | 'aprovado';

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

export default function Badge({ children, variant = 'secondary', className = '' }: BadgeProps) {
  // Mapeia classes customizadas do Figma se aplicável
  if (variant === 'apto-banca' || variant === 'solicitada') {
    return <span className={`badge-status badge-solicitada ${className}`}>{children}</span>;
  }
  if (variant === 'confirmada') {
    return <span className={`badge-status badge-confirmada ${className}`}>{children}</span>;
  }
  if (variant === 'realizada' || variant === 'aprovado') {
    return <span className={`badge-status badge-realizada ${className}`}>{children}</span>;
  }
  if (variant === 'cancelada') {
    return <span className={`badge-status badge-cancelada ${className}`}>{children}</span>;
  }
  if (variant === 'rejeitado') {
    return <span className={`badge-status badge-rejeitado ${className}`}>{children}</span>;
  }

  return (
    <span className={`badge text-bg-${variant} ${className}`}>
      {children}
    </span>
  );
}
