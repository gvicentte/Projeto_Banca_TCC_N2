import type { SelectHTMLAttributes } from 'react';

export interface SelectOption {
  value: string | number;
  label: string;
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: SelectOption[];
  error?: string;
}

export default function Select({ label, id, name, options, error, ...props }: SelectProps) {
  const selectId = id || name;
  return (
    <div className="mb-3">
      <label htmlFor={selectId} className="form-label">{label}</label>
      <select
        id={selectId}
        name={name}
        className={`form-select ${error ? 'is-invalid' : ''}`}
        {...props}
      >
        <option value="">Selecione...</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <div className="invalid-feedback">{error}</div>}
    </div>
  );
}
