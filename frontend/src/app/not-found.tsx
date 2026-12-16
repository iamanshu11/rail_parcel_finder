import Link from "next/link";
import { buttonClasses } from "@/components/common/Button";
import { ROUTES } from "@/lib/constants/routes";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-20 text-center sm:py-28">
      <p className="text-sm font-semibold uppercase tracking-wide text-accent">404</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink">Page not found</h1>
      <p className="mt-3 text-ink-muted">
        This page doesn’t exist. If you were looking for a parcel, start from the PRR form.
      </p>
      <Link href={ROUTES.home} className={`${buttonClasses("primary", "lg")} mt-8`}>
        Go to parcel tracking
      </Link>
    </div>
  );
}
