import type { InputHTMLAttributes, Ref } from "react";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
  ref?: Ref<HTMLInputElement>;
}

export function Input({ invalid = false, className = "", ...props }: InputProps) {
  return (
    <input
      aria-invalid={invalid || undefined}
      className={[
        "h-12 w-full rounded-lg border bg-surface px-4 text-base text-ink",
        "placeholder:text-ink-muted/70",
        invalid ? "border-danger" : "border-line-strong",
        className,
      ].join(" ")}
      {...props}
    />
  );
}
