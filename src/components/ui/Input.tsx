import type { InputHTMLAttributes } from "react";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export function Input({ label, className = "", ...props }: InputProps) {
  if (!label) return <input className={className} {...props} />;
  return (
    <label>
      <span>{label}</span>
      <input className={className} {...props} />
    </label>
  );
}
