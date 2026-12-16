const STEPS = [
  {
    title: "Enter your PRR",
    body: "Type the 10-digit PRR number from your Parcel Way Bill or Luggage Ticket. We check the format before you continue.",
  },
  {
    title: "We copy it and open the official portal",
    body: "Your PRR is copied to the clipboard and parcel.indianrail.gov.in opens in a new tab.",
  },
  {
    title: "Finish on the official site",
    body: "Paste the PRR, answer the portal’s security question and select Track Now. The status you see comes from Indian Railways.",
  },
] as const;

export function TrackingInstructions() {
  return (
    <ol className="grid gap-4 md:grid-cols-3">
      {STEPS.map((step, index) => (
        <li key={step.title} className="rounded-2xl border border-line bg-surface-raised p-5">
          <span
            aria-hidden="true"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-brand text-sm font-bold text-brand-contrast"
          >
            {index + 1}
          </span>
          <h3 className="mt-3 font-semibold text-ink">
            <span className="sr-only">Step {index + 1}: </span>
            {step.title}
          </h3>
          <p className="mt-1 text-sm text-ink-muted">{step.body}</p>
        </li>
      ))}
    </ol>
  );
}
