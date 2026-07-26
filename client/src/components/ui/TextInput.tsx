import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";

interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

export function TextInput({ label, id, className = "", ...rest }: TextInputProps): JSX.Element {
  const inputId = id ?? label.toLowerCase().replace(/\s+/g, "-");
  return (
    <label htmlFor={inputId} className="block">
      <span className="mb-1.5 block text-sm font-medium text-ink-muted">{label}</span>
      <input
        id={inputId}
        className={`w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-ink placeholder:text-ink-muted/60 focus:border-hours focus:outline-none ${className}`}
        {...rest}
      />
    </label>
  );
}

interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
}

export function TextArea({ label, id, className = "", ...rest }: TextAreaProps): JSX.Element {
  const textareaId = id ?? label.toLowerCase().replace(/\s+/g, "-");
  return (
    <label htmlFor={textareaId} className="block">
      <span className="mb-1.5 block text-sm font-medium text-ink-muted">{label}</span>
      <textarea
        id={textareaId}
        className={`w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-ink placeholder:text-ink-muted/60 focus:border-hours focus:outline-none ${className}`}
        {...rest}
      />
    </label>
  );
}
