import { notFound } from "next/navigation";

/** Any unknown path under a locale (e.g. /en/nope) renders the localised 404. */
export default function CatchAll() {
  notFound();
}
