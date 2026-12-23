import type { ReactNode } from "react";

interface FieldProps {
  id: string;
  label: string;
  error?: string;
  optional?: boolean;
  className?: string;
  children: ReactNode;
}

export function Field({ id, label, error, optional, className, children }: FieldProps) {
  return (
    <div className={className}>
      <label className="mb-1.5 block text-sm font-semibold text-slate-800" htmlFor={id}>
        {label}
        {optional && <span className="font-normal text-slate-500"> (необов’язково)</span>}
      </label>
      {children}
      {error && (
        <p className="mt-1.5 text-sm text-red-700" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}

/** Атрибути, які пов'язують поле з його повідомленням про помилку. */
export function fieldA11y(id: string, error?: string) {
  return {
    id,
    "aria-invalid": Boolean(error),
    "aria-describedby": error ? `${id}-error` : undefined,
  };
}
