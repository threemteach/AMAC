import type { ButtonHTMLAttributes, ReactNode } from "react";

export type ButtonVariant = "primary" | "secondary" | "ghost";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  children: ReactNode;
}

export function Button({ variant = "primary", className = "", type = "button", children, ...props }: ButtonProps) {
  return (
    <button
      type={type}
      data-variant={variant}
      className={className}
      {...props}
    >
      {children}
    </button>
  );
}
