type Handlers = {
  start: () => void;
  /** Distance from where the drag began, in pixels. */
  move: (distance: number) => void;
  /** Speed at release, in pixels per second. */
  end: (speed: number) => void;
};

const THRESHOLD = 6;

/** Horizontal drag that does not turn into a click on the card under the pointer. */
export function listenToDrag(area: HTMLElement, { start, move, end }: Handlers) {
  let origin: number | null = null;
  let dragging = false;
  let speed = 0;
  let last = { x: 0, time: 0 };

  function onDown(event: PointerEvent) {
    if (event.button !== 0) return;
    origin = event.clientX;
    speed = 0;
    last = { x: event.clientX, time: event.timeStamp };
  }

  function onMove(event: PointerEvent) {
    if (origin === null) return;
    const distance = event.clientX - origin;
    if (!dragging) {
      if (Math.abs(distance) < THRESHOLD) return;
      dragging = true;
      area.setPointerCapture(event.pointerId);
      area.dataset.dragging = "";
      start();
    }
    const elapsed = event.timeStamp - last.time;
    if (elapsed > 0) {
      speed = ((event.clientX - last.x) / elapsed) * 1000;
      last = { x: event.clientX, time: event.timeStamp };
    }
    move(distance);
  }

  function onUp() {
    origin = null;
    if (!dragging) return;
    dragging = false;
    delete area.dataset.dragging;
    // The browser still fires a click on the card after a drag.
    const swallow = (event: MouseEvent) => {
      event.preventDefault();
      event.stopPropagation();
    };
    area.addEventListener("click", swallow, { capture: true, once: true });
    setTimeout(() => area.removeEventListener("click", swallow, { capture: true }));
    end(speed);
  }

  area.addEventListener("pointerdown", onDown);
  area.addEventListener("pointermove", onMove);
  area.addEventListener("pointerup", onUp);
  area.addEventListener("pointercancel", onUp);
  return () => {
    area.removeEventListener("pointerdown", onDown);
    area.removeEventListener("pointermove", onMove);
    area.removeEventListener("pointerup", onUp);
    area.removeEventListener("pointercancel", onUp);
  };
}
