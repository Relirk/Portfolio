import { listenToDrag } from "./drag";
import { frameDelta } from "./frame";

// Endless movement shared by the ring and the curved walls: it runs on its own,
// speeds up with the page scroll, follows a drag and stops on keyboard focus.

type Options = {
  area: HTMLElement;
  /** Pixels per second; negative runs to the left. */
  speed: number;
  /** Speed at the start, which then settles into the normal one. */
  launch?: number;
  /** Distance between two cards, in pixels. */
  pitch: () => number;
  count: number;
  render: (position: number) => void;
};

const SCROLL_PUSH = 0.45;

let paused = false;

/** Stops or resumes every flow on the page. */
export function pauseFlows(value: boolean) {
  paused = value;
}

export function createFlow({ area, speed, launch = speed, pitch, count, render }: Options) {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let position = 0;
  let velocity = still ? 0 : launch;
  let goal: number | null = null;
  let dragFrom: number | null = null;
  let hovering = false;
  let focused = false;
  let frame = 0;
  let last = 0;
  let scroll = 0;

  function tick(now: number) {
    const delta = frameDelta(now, last);
    last = now;
    const scrolled = window.scrollY - scroll;
    scroll = window.scrollY;

    if (dragFrom === null) {
      const idle = still || paused || focused;
      const cruise = idle ? 0 : hovering ? speed * 0.2 : speed;
      velocity += (cruise - velocity) * (1 - Math.exp(-delta * 2.2));
      position += velocity * delta;
      if (!idle) position += Math.abs(scrolled) * Math.sign(speed) * SCROLL_PUSH;
      if (goal !== null) {
        position += (goal - position) * (1 - Math.exp(-delta * 8));
        if (Math.abs(goal - position) < 0.5) goal = null;
      }
    }
    render(position);
    frame = requestAnimationFrame(tick);
  }

  const stopDrag = listenToDrag(area, {
    start() {
      dragFrom = position;
      goal = null;
    },
    move(distance) {
      position = dragFrom! + distance;
    },
    end(released) {
      dragFrom = null;
      velocity = released;
    },
  });

  function onOver(event: PointerEvent) {
    hovering =
      event.pointerType === "mouse" && (event.target as Element).closest("[data-card]") !== null;
  }
  function onLeave() {
    hovering = false;
  }
  function onFocus(event: FocusEvent) {
    const card = event.target as HTMLElement;
    if (!card.matches("[data-card]:focus-visible")) return;
    focused = true;
    velocity = 0;
    const period = pitch() * count;
    const target = -Number(card.dataset.card) * pitch();
    goal = target + period * Math.round((position - target) / period);
  }
  function onBlur() {
    focused = false;
  }

  const visibility = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    if (!entry.isIntersecting) return;
    last = performance.now();
    scroll = window.scrollY;
    frame = requestAnimationFrame(tick);
  });
  visibility.observe(area);
  area.addEventListener("pointerover", onOver);
  area.addEventListener("pointerleave", onLeave);
  area.addEventListener("focusin", onFocus);
  area.addEventListener("focusout", onBlur);

  return () => {
    cancelAnimationFrame(frame);
    visibility.disconnect();
    stopDrag();
    area.removeEventListener("pointerover", onOver);
    area.removeEventListener("pointerleave", onLeave);
    area.removeEventListener("focusin", onFocus);
    area.removeEventListener("focusout", onBlur);
  };
}
