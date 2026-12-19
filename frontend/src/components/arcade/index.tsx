"use client";

import { lazy, Suspense, useEffect, useState } from "react";
import { onOpenArcade } from "@/lib/arcade";

// The game is only downloaded by who finds it.
const Game = lazy(() => import("./game"));

export default function Arcade() {
  const [open, setOpen] = useState(false);
  useEffect(() => onOpenArcade(() => setOpen(true)), []);

  return (
    open && (
      <Suspense>
        <Game onClose={() => setOpen(false)} />
      </Suspense>
    )
  );
}
