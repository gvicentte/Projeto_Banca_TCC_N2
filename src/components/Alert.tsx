import type { ReactNode } from 'react';

type AlertVariant = 'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'info';

interface AlertProps {
  children: ReactNode;
  variant?: AlertVariant;
  onClose?: () => void;
}

export default function Alert({ children, variant = 'info', onClose }: AlertProps) {
  return (
    <div className={`alert alert-${variant} alert-dismissible fade show`} role="alert">
      {children}
      {onClose && (
        <button type="button" className="btn-close" aria-label="Close" onClick={onClose} />
      )}
    </div>
  );
}
