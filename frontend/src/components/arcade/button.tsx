"use client";

import { openArcade } from "@/lib/arcade";

type Props = { className?: string; children: React.ReactNode };

export default function ArcadeButton({ className, children }: Props) {
  return (
    <button type="button" className={className} onClick={openArcade}>
      {children}
    </button>
  );
}
