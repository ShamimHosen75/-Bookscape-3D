export type CursorKind = "default" | "pointer" | "grab" | "grabbing";

/**
 * Cursor state lives on <body data-cursor>, which both the native cursor CSS
 * and the custom cursor component react to.
 */
export const setCursor = (kind: CursorKind) => {
  if (typeof document === "undefined") return;
  document.body.dataset.cursor = kind;
};
