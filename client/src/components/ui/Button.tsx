import type { ButtonHTMLAttributes } from "react";

type ButtonVariant = "primary" | "secondary" | "ghost";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: "bg-hours text-white hover:opacity-90 disabled:opacity-50",
  secondary: "bg-surface text-ink border border-border hover:bg-border/40 disabled:opacity-50",
  ghost: "text-ink-muted hover:text-ink disabled:opacity-50",
};

/** Flat, warm, rounded — matches the PRD's "no gradients, no heavy shadows" direction. */
export function Button({ variant = "primary", className = "", ...rest }: ButtonProps): JSX.Element {
  return (
    <button
      className={`rounded-full px-5 py-2.5 font-medium transition-colors ${VARIANT_CLASSES[variant]} ${className}`}
      {...rest}
    />
  );
}
