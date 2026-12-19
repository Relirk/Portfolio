"use client";

import { useEffect, useRef } from "react";
import { openArcade } from "@/lib/arcade";
import type { VoxelItem } from "@/lib/voxel-stage";

type Props = {
  /** Keep this array outside the component, so the scene is created once. */
  items: VoxelItem[];
  layout: "orbit" | "center";
  figureId?: string;
  className?: string;
};

export default function VoxelStage({ items, layout, figureId, className }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;
    let destroy = () => {};

    async function start() {
      const figure = figureId
        ? (document.getElementById(figureId) as HTMLImageElement | null)
        : null;
      const [{ createVoxelStage }] = await Promise.all([
        import("@/lib/voxel-stage"),
        figure?.decode().catch(() => {}),
      ]);
      if (cancelled) return;
      const stop = createVoxelStage({
        canvas: canvas!,
        items,
        layout,
        figure,
        still: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        // Breaking all the items of the hero opens the hidden game.
        onAllBroken: layout === "orbit" ? openArcade : undefined,
      });
      if (stop) destroy = stop;
    }

    // The scene is decoration: it loads when it is near the screen and the
    // browser has finished the work that matters.
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        if ("requestIdleCallback" in window) requestIdleCallback(start, { timeout: 1500 });
        else setTimeout(start, 200);
      },
      { rootMargin: "300px" },
    );
    near.observe(canvas);

    return () => {
      cancelled = true;
      near.disconnect();
      destroy();
    };
  }, [items, layout, figureId]);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
