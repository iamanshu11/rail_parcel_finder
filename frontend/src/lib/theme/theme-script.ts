import { STORAGE_KEYS } from "@/lib/constants/app";

/**
 * Inline script that applies the saved theme before first paint.
 * It must stay a constant with no user data. It is rendered with the
 * request's CSP nonce in the root layout.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var p=localStorage.getItem(${JSON.stringify(
  STORAGE_KEYS.theme,
)});var d=p==="dark"||((p!=="light")&&window.matchMedia("(prefers-color-scheme: dark)").matches);var r=document.documentElement;r.classList.toggle("dark",d);r.style.colorScheme=d?"dark":"light";}catch(e){}})();`;
