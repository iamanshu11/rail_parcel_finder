import { Fragment, type ReactNode } from "react";
import { tokenize } from "@/lib/i18n/format";

/**
 * Renders a translated string with **bold** runs and {slot} placeholders
 * filled by React nodes, e.g. <Rich text={t.copied} slots={{ prr: <code/> }} />.
 */
export function Rich({ text, slots = {} }: { text: string; slots?: Record<string, ReactNode> }) {
  return (
    <>
      {tokenize(text).map((token, index) => {
        if (token.type === "bold") return <strong key={index}>{token.value}</strong>;
        if (token.type === "slot") return <Fragment key={index}>{slots[token.name] ?? `{${token.name}}`}</Fragment>;
        return <Fragment key={index}>{token.value}</Fragment>;
      })}
    </>
  );
}
