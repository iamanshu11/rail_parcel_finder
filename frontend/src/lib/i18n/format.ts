/**
 * Replaces {name} placeholders in a dictionary string. Unknown placeholders
 * are left in place so a missing value is visible rather than silently empty.
 */
export function format(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    Object.prototype.hasOwnProperty.call(values, key) ? String(values[key]) : match,
  );
}

export type RichToken = { type: "text"; value: string } | { type: "bold"; value: string } | { type: "slot"; name: string };

/**
 * Splits a dictionary string into text, **bold** and {slot} tokens so
 * components can render inline elements (links, code) as React nodes, never
 * as raw HTML strings.
 */
export function tokenize(template: string): RichToken[] {
  const tokens: RichToken[] = [];
  for (const part of template.split(/(\*\*[^*]+\*\*|\{\w+\})/g)) {
    if (!part) continue;
    if (part.startsWith("**") && part.endsWith("**")) tokens.push({ type: "bold", value: part.slice(2, -2) });
    else if (/^\{\w+\}$/.test(part)) tokens.push({ type: "slot", name: part.slice(1, -1) });
    else tokens.push({ type: "text", value: part });
  }
  return tokens;
}
