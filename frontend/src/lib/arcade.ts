const OPEN = "openarcade";

/** Opens the hidden game, from anywhere on the site. */
export function openArcade() {
  window.dispatchEvent(new Event(OPEN));
}

export function onOpenArcade(listener: () => void) {
  window.addEventListener(OPEN, listener);
  return () => window.removeEventListener(OPEN, listener);
}
