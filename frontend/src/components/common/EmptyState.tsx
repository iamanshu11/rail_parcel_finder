import type { ReactNode } from "react";

export interface EmptyStateProps {
  title: string;
  description?: ReactNode;
  icon?: ReactNode;
}

export function EmptyState({ title, description, icon }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed border-line px-4 py-8 text-center">
      {icon ? <div className="mb-3 text-ink-muted">{icon}</div> : null}
      <p className="font-semibold text-ink">{title}</p>
      {description ? <div className="mt-1 max-w-xs text-sm text-ink-muted">{description}</div> : null}
    </div>
  );
}
