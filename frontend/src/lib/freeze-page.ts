/**
 * Stops the page behind something that covers the whole screen: its 3D scenes,
 * carousels and animations pause, and resume where they were. Returns the
 * function that brings it back.
 */
export function freezePage() {
  const parts = [...document.querySelectorAll<HTMLElement>("body > header, body > main")];
  // Contents that are skipped have no size, so the height keeps the scroll in place.
  const heights = parts.map((part) => part.offsetHeight);
  parts.forEach((part, index) => {
    part.style.height = `${heights[index]}px`;
    part.style.contentVisibility = "hidden";
  });
  return () => {
    for (const part of parts) {
      part.style.height = "";
      part.style.contentVisibility = "";
    }
  };
}
