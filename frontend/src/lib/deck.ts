import { listenToDrag } from "./drag";
import { frameDelta } from "./frame";

// Drives the 3D card carousel. React renders the cards once; this moves them
// with transforms only and stops its loop as soon as the deck is at rest.

type Options = {
  stage: HTMLElement;
  progress: HTMLElement;
  /** Index of the card the deck opens on. */
  first: number;
  still: boolean;
  onSelect: (index: number) => void;
};

export type Deck = {
  go: (index: number) => void;
  destroy: () => void;
};

/** Sideways scroll, in pixels, that moves the deck by one card. */
const WHEEL_STEP = 90;

export function createDeck({ stage, progress, first, still, onSelect }: Options): Deck {
  const cards = [...stage.querySelectorAll<HTMLElement>("[data-card]")];
  // Cards plus the decorative card backs before the first and after the last.
  const slides = [...stage.querySelectorAll<HTMLElement>("[data-slide]")].map((element) => ({
    element,
    index: Number(element.dataset.slide),
    dim: element.querySelector<HTMLElement>("[data-dim]"),
  }));
  const lastIndex = cards.length - 1;
  const clamp = (value: number) => Math.min(Math.max(value, 0), lastIndex);

  let cardWidth = cards[0].offsetWidth;
  let position = first;
  let velocity = 0;
  let target = first;
  let selected = first;
  let dealt = still ? 1 : 0;
  let wheelTravel = 0;
  let frame = 0;
  let last = 0;
  let dragFrom: number | null = null;

  function render() {
    for (const { element, index, dim } of slides) {
      const offset = index - position;
      const distance = Math.abs(offset);
      const visible = distance < 4;
      element.style.visibility = visible ? "" : "hidden";
      if (!visible) continue;

      const near = Math.min(distance, 1);
      const x = Math.sign(offset) * (near * 0.98 + Math.max(distance - 1, 0) * 0.6) * cardWidth;
      const z = -near * 130 - Math.max(distance - 1, 0) * 150;
      const turn = -Math.max(-1, Math.min(1, offset)) * 36;
      // While the deck is dealt, cards rise from a pile at the bottom.
      const pile = 1 - dealt;
      element.style.transform =
        `translate3d(${x * dealt}px, ${pile * 260}px, ${z - pile * distance * 14}px) ` +
        `rotateY(${turn * dealt}deg) rotateZ(${pile * (index % 2 ? 9 : -9)}deg)`;
      element.style.zIndex = String(100 - Math.round(distance * 10));
      element.style.opacity = String(Math.min(1, 4 - distance) * Math.min(1, dealt * 2));
      if (dim) dim.style.opacity = String(Math.min(0.75, distance * 0.3));
    }
    progress.style.transform = `scaleX(${(clamp(position) + 1) / cards.length})`;
  }

  function tick(now: number) {
    const delta = frameDelta(now, last);
    last = now;
    if (dragFrom === null) {
      velocity += ((target - position) * 130 - velocity * 19) * delta;
      position += velocity * delta;
    }
    dealt += (1 - dealt) * (1 - Math.exp(-delta * 7));

    const nearest = clamp(Math.round(position));
    if (nearest !== selected) {
      selected = nearest;
      onSelect(nearest);
    }

    const resting =
      dragFrom === null &&
      Math.abs(target - position) < 0.001 &&
      Math.abs(velocity) < 0.01 &&
      dealt > 0.999;
    if (resting) {
      position = target;
      dealt = 1;
    }
    render();
    frame = resting ? 0 : requestAnimationFrame(tick);
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function go(index: number) {
    target = clamp(index);
    if (still) {
      position = target;
      velocity = 0;
    }
    wake();
  }

  const stopDrag = listenToDrag(stage, {
    start() {
      dragFrom = position;
      wake();
    },
    move(distance) {
      const raw = dragFrom! - distance / (cardWidth * 0.8);
      const limited = clamp(raw);
      // Past the first or last card the deck resists.
      position = limited + (raw - limited) * 0.3;
    },
    end(speed) {
      dragFrom = null;
      velocity = -speed / (cardWidth * 0.8);
      target = clamp(Math.round(position + velocity * 0.18));
      wake();
    },
  });

  // Sideways scrolling on a trackpad; vertical scrolling stays with the page.
  function onWheel(event: WheelEvent) {
    if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
    event.preventDefault();
    wheelTravel += event.deltaX;
    if (Math.abs(wheelTravel) < WHEEL_STEP) return;
    go(target + Math.sign(wheelTravel));
    wheelTravel = 0;
  }

  const resize = new ResizeObserver(() => {
    cardWidth = cards[0].offsetWidth;
    render();
  });
  resize.observe(cards[0]);

  // The cards are dealt the first time the deck is seen.
  const seen = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      seen.disconnect();
      wake();
    },
    { threshold: 0.25 },
  );
  seen.observe(stage);

  stage.addEventListener("wheel", onWheel, { passive: false });

  return {
    go,
    destroy() {
      cancelAnimationFrame(frame);
      resize.disconnect();
      seen.disconnect();
      stopDrag();
      stage.removeEventListener("wheel", onWheel);
    },
  };
}
