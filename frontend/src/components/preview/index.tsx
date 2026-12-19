"use client";

import { useEffect, useRef, useState } from "react";
import { coverPosition } from "@/components/cover";
import type { Project } from "@/data/projects";
import styles from "./styles.module.css";

type Props = {
  project: Project;
  className?: string;
  /** Plays right away, with a pause button. Without it, the clip plays while
   * the link around it is pointed at or focused. */
  controls?: boolean;
};

/** Muted clip over the cover; renders nothing for projects without one. */
export default function Preview(props: Props) {
  return props.project.preview ? <Clip {...props} /> : null;
}

function Clip({ project, className = "", controls }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const video = videoRef.current!;
    // React leaves this attribute out of the HTML, and browsers only play
    // muted clips without a click.
    video.muted = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (controls) {
      const start = () => play(video);
      if (document.readyState === "complete") {
        start();
        return;
      }
      // On a slow network the clip would hold back the cover.
      window.addEventListener("load", start, { once: true });
      return () => window.removeEventListener("load", start);
    }

    const link = video.closest("a");
    if (!link) return;
    const onEnter = (event: PointerEvent) => {
      if (event.pointerType === "mouse") play(video);
    };
    const onFocus = () => {
      if (link.matches(":focus-visible")) play(video);
    };
    const stop = () => video.pause();
    link.addEventListener("pointerenter", onEnter);
    link.addEventListener("pointerleave", stop);
    link.addEventListener("focus", onFocus);
    link.addEventListener("blur", stop);
    return () => {
      link.removeEventListener("pointerenter", onEnter);
      link.removeEventListener("pointerleave", stop);
      link.removeEventListener("focus", onFocus);
      link.removeEventListener("blur", stop);
    };
  }, [controls]);

  return (
    <>
      <video
        ref={videoRef}
        className={`${styles.clip} ${className}`}
        // With controls, the paused frame stays; on a card the cover comes back.
        data-visible={(controls ? started : playing) || undefined}
        style={{ objectPosition: coverPosition(project) }}
        data-src={project.preview}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
        onPlaying={() => {
          setPlaying(true);
          setStarted(true);
        }}
        onPause={() => setPlaying(false)}
      />
      {controls && (
        <button
          type="button"
          className={styles.toggle}
          onClick={() => {
            const video = videoRef.current!;
            if (video.paused) play(video);
            else video.pause();
          }}
        >
          {playing ? "Pausar o vídeo" : "Ver em movimento"}
        </button>
      )}
    </>
  );
}

// The address is only set here because WebKit holds the load event of the page
// for a clip that is not playing. The cover stays when the clip cannot play.
function play(video: HTMLVideoElement) {
  if (!video.src) video.src = video.dataset.src!;
  video.play().catch(() => {});
}
