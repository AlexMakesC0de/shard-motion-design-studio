const FOCUSABLE = "button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), video[controls]";

/** Tab goes round inside an open dialog instead of on to the page behind it. */
export function keepTabInside(e: KeyboardEvent, panel: HTMLElement | null) {
  if (e.key !== "Tab" || !panel) return;
  const all = [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)];
  if (!all.length) return;
  const at = document.activeElement;
  const edge = e.shiftKey ? all[0] : all[all.length - 1];
  if (at !== edge && panel.contains(at)) return;
  e.preventDefault();
  (e.shiftKey ? all[all.length - 1] : all[0]).focus();
}
