import type { TextareaHTMLAttributes } from 'react';

interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
}

export default function TextArea({ label, id, name, error, rows = 3, ...props }: TextAreaProps) {
  const textareaId = id || name;
  return (
    <div className="mb-3">
      <label htmlFor={textareaId} className="form-label">{label}</label>
      <textarea
        id={textareaId}
        name={name}
        rows={rows}
        className={`form-control ${error ? 'is-invalid' : ''}`}
        {...props}
      />
      {error && <div className="invalid-feedback">{error}</div>}
    </div>
  );
}
