import type { InputHTMLAttributes } from 'react';

interface FileInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export default function FileInput({ label, id, name, accept = 'application/pdf', error, ...props }: FileInputProps) {
  const inputId = id || name;
  return (
    <div className="mb-3">
      <label htmlFor={inputId} className="form-label">{label}</label>
      <input
        type="file"
        id={inputId}
        name={name}
        accept={accept}
        className={`form-control ${error ? 'is-invalid' : ''}`}
        {...props}
      />
      {error && <div className="invalid-feedback">{error}</div>}
    </div>
  );
}
