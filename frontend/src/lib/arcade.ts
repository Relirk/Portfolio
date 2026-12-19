const OPEN = "openarcade";

// A click can come before the game listens; it then opens as soon as it does.
let waiting = false;

/** Opens the hidden game, from anywhere on the site. */
export function openArcade() {
  waiting = true;
  window.dispatchEvent(new Event(OPEN));
}

export function onOpenArcade(listener: () => void) {
  function open() {
    waiting = false;
    listener();
  }
  if (waiting) open();
  window.addEventListener(OPEN, open);
  return () => window.removeEventListener(OPEN, open);
}
