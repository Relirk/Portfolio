"use client";

import { useEffect, useRef, useState } from "react";
import PixelSprite from "@/components/pixel-sprite";
import { freezePage } from "@/lib/freeze-page";
import { createRunner, type Runner } from "@/lib/runner";
import { createSound, type Sound } from "@/lib/sound";
import styles from "./styles.module.css";

const BEST = "arcade-best";
const MUTED = "arcade-muted";
const JUMP_KEYS = [" ", "ArrowUp", "w", "W"];

// Storage may be blocked by the browser; the choices are then lost on close.
function read(key: string) {
  try {
    return Number(localStorage.getItem(key)) || 0;
  } catch {
    return 0;
  }
}

function save(key: string, value: number) {
  try {
    localStorage.setItem(key, String(value));
  } catch {}
}

type Result = { score: number; record: boolean };

export default function Game({ onClose }: { onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const groundRef = useRef<HTMLDivElement>(null);
  const scoreRef = useRef<HTMLElement>(null);
  const runnerRef = useRef<Runner>(null);
  const soundRef = useRef<Sound>(null);
  const [phase, setPhase] = useState<"ready" | "running" | "over" | "unsupported">("ready");
  const [best, setBest] = useState(() => read(BEST));
  const [muted, setMuted] = useState(() => read(MUTED) === 1);
  const [heart, setHeart] = useState(false);
  const [result, setResult] = useState<Result>({ score: 0, record: false });

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    dialogRef.current!.showModal();
    stageRef.current!.focus();
    const unfreeze = freezePage();
    const sound = createSound(read(MUTED) === 1);
    soundRef.current = sound;
    const runner = createRunner({
      canvas: canvasRef.current!,
      ground: groundRef.current!,
      onScore(score) {
        // Written straight to the page: the score changes many times a second.
        scoreRef.current!.textContent = String(score);
        if (score > 0) return;
        setPhase("running");
        sound.startMusic();
      },
      onHeart: setHeart,
      onSound: sound.play,
      onEnd(score) {
        const previous = read(BEST);
        const record = score > previous;
        if (record) save(BEST, score);
        setBest(Math.max(score, previous));
        setResult({ score, record });
        setPhase("over");
        sound.stopMusic();
        sound.play(record ? "record" : "over");
      },
    });
    runnerRef.current = runner;
    if (!runner) setPhase("unsupported");
    return () => {
      runner?.destroy();
      sound.destroy();
      unfreeze();
      // The browser cannot give the focus back to a part that was frozen.
      opener?.focus({ preventScroll: true });
    };
  }, []);

  function press() {
    soundRef.current?.unlock();
    runnerRef.current?.press();
  }

  function toggleSound() {
    const next = !muted;
    setMuted(next);
    save(MUTED, next ? 1 : 0);
    soundRef.current?.unlock();
    soundRef.current?.mute(next);
    // Otherwise the space bar would press the button instead of jumping.
    stageRef.current!.focus();
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.arcade}
      aria-labelledby="arcade-title"
      onClose={onClose}
      onKeyDown={(event) => {
        if (event.key.toLowerCase() === "m" && !event.repeat) toggleSound();
        if (!JUMP_KEYS.includes(event.key)) return;
        if ((event.target as Element).closest("button")) return;
        event.preventDefault();
        if (!event.repeat) press();
      }}
      onPointerDown={(event) => {
        if (!(event.target as Element).closest("button")) press();
      }}
      // Safari on a phone only allows sound when the finger leaves the screen.
      onPointerUp={() => soundRef.current?.unlock()}
    >
      <div className={styles.bar}>
        <h2 id="arcade-title" className={styles.title}>
          Player 2
        </h2>
        <p className={styles.score}>
          <PixelSprite
            className={heart ? styles.heart : styles.no_heart}
            name="heart"
            flat
          />
          <span className="sr-only">{heart ? "Vida extra guardada." : ""} Pontos:</span>
          <strong ref={scoreRef}>0</strong>
          <span>Recorde {best}</span>
        </p>
        <button
          type="button"
          className={styles.sound}
          aria-label="Som"
          aria-pressed={!muted}
          title={muted ? "Ligar o som (M)" : "Desligar o som (M)"}
          onClick={toggleSound}
        >
          <PixelSprite name={muted ? "muted" : "speaker"} flat />
        </button>
        <button type="button" className={styles.close} onClick={() => dialogRef.current?.close()}>
          Sair
        </button>
      </div>

      <div
        ref={stageRef}
        className={styles.stage}
        tabIndex={-1}
        role="group"
        aria-label="Jogo de corrida. Espaço pula."
      >
        <div className={styles.ground}>
          <div ref={groundRef} className={styles.strip} />
        </div>
        <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />

        <div className={styles.message} role="status">
          {phase === "ready" && (
            <>
              <p className={styles.big}>Você achou o player 2</p>
              <p>Pule o hardware e pegue as moedas. O coração salva de uma batida.</p>
              <p className={styles.keys}>Espaço ou toque na tela para pular</p>
            </>
          )}
          {phase === "over" && (
            <>
              <p className={styles.big}>{result.record ? "Novo recorde" : "Fim de jogo"}</p>
              <p>
                {result.score} {result.score === 1 ? "ponto" : "pontos"}. Espaço ou toque na tela
                para tentar de novo.
              </p>
            </>
          )}
          {phase === "unsupported" && (
            <p>Este navegador não tem o WebGL 2, que o jogo usa para desenhar.</p>
          )}
        </div>
      </div>
    </dialog>
  );
}
