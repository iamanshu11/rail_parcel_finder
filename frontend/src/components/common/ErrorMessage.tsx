export interface ErrorMessageProps {
  id: string;
  message: string | null;
}

/**
 * Inline field error. The element is always rendered so its id can stay in
 * `aria-describedby`; screen readers announce changes through `aria-live`.
 */
export function ErrorMessage({ id, message }: ErrorMessageProps) {
  return (
    <p id={id} aria-live="polite" className="min-h-5 text-sm font-medium text-danger">
      {message ? (
        <>
          <span aria-hidden="true">⚠ </span>
          {message}
        </>
      ) : null}
    </p>
  );
}
