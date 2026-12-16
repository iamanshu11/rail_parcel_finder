import type { InputHTMLAttributes, Ref } from "react";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
  /** Shows the success style (e.g. a complete, valid PRR). */
  valid?: boolean;
  ref?: Ref<HTMLInputElement>;
}

/** Text input. Size and shape come from `className`; state colours from props. */
export function Input({ invalid = false, valid = false, className = "h-12 rounded-lg", ...props }: InputProps) {
  return (
    <input
      aria-invalid={invalid || undefined}
      className={[
        "w-full border bg-surface px-4 text-ink transition-[border-color,box-shadow] duration-200",
        "placeholder:text-ink-muted/70 focus:border-accent",
        invalid ? "border-danger ring-2 ring-danger/20" : valid ? "border-success ring-2 ring-success/30" : "border-line-strong",
        className,
      ].join(" ")}
      {...props}
    />
  );
}
