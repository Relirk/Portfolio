import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import type { Project } from "@/data/projects";

// The open project lives in the URL (#id-...), so it can be linked to and the
// browser's back button closes it.

const URL_CHANGE = "projecturlchange";

function subscribe(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  window.addEventListener(URL_CHANGE, onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener(URL_CHANGE, onChange);
  };
}

function update(method: "pushState" | "replaceState", url: string) {
  // Next.js keeps its router in sync with these two methods.
  window.history[method](null, "", url);
  flushSync(() => {
    window.dispatchEvent(new Event(URL_CHANGE));
  });
}

export function useProjectHash() {
  return useSyncExternalStore(
    subscribe,
    () => window.location.hash,
    () => "",
  );
}

export function closeProject() {
  update("replaceState", window.location.pathname);
}

/** Opens the modal. The cover inside the clicked element morphs into it. */
export function openProject(event: React.MouseEvent<HTMLElement>, project: Project) {
  // Leave "open in new tab" and similar clicks to the browser.
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();

  const open = () => update("pushState", `#id-${project.id}`);
  const cover = event.currentTarget.querySelector("img");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!cover || reduced || !document.startViewTransition) {
    open();
    return;
  }
  cover.style.viewTransitionName = "project-cover";
  document.startViewTransition(() => {
    cover.style.viewTransitionName = "";
    open();
  });
}
