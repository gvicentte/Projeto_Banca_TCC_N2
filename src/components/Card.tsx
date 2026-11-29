import type { ReactNode } from 'react';

interface CardProps {
  title?: string;
  children: ReactNode;
  className?: string;
}

export default function Card({ title, children, className = '' }: CardProps) {
  return (
    <div className={`card shadow-sm ${className}`}>
      {title && (
        <div className="card-header bg-white fw-bold">
          {title}
        </div>
      )}
      <div className="card-body">
        {children}
      </div>
    </div>
  );
}
