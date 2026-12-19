"use client";

import { useEffect, useRef, useState } from "react";
import PixelSprite from "@/components/pixel-sprite";
import { createRunner, type Runner } from "@/lib/runner";
import styles from "./styles.module.css";

const BEST = "arcade-best";
const JUMP_KEYS = [" ", "ArrowUp", "w", "W"];

// Storage may be blocked by the browser; the record is then lost on close.
function readBest() {
  try {
    return Number(localStorage.getItem(BEST)) || 0;
  } catch {
    return 0;
  }
}

function saveBest(score: number) {
  try {
    localStorage.setItem(BEST, String(score));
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
  const [phase, setPhase] = useState<"ready" | "running" | "over" | "unsupported">("ready");
  const [best, setBest] = useState(readBest);
  const [heart, setHeart] = useState(false);
  const [result, setResult] = useState<Result>({ score: 0, record: false });

  useEffect(() => {
    dialogRef.current!.showModal();
    stageRef.current!.focus();
    const runner = createRunner({
      canvas: canvasRef.current!,
      ground: groundRef.current!,
      onScore(score) {
        // Written straight to the page: the score changes many times a second.
        scoreRef.current!.textContent = String(score);
        if (score === 0) setPhase("running");
      },
      onHeart: setHeart,
      onEnd(score) {
        const previous = readBest();
        if (score > previous) saveBest(score);
        setBest(Math.max(score, previous));
        setResult({ score, record: score > previous });
        setPhase("over");
      },
    });
    runnerRef.current = runner;
    if (!runner) setPhase("unsupported");
    return () => runner?.destroy();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className={styles.arcade}
      aria-labelledby="arcade-title"
      onClose={onClose}
      onKeyDown={(event) => {
        if (!JUMP_KEYS.includes(event.key)) return;
        if ((event.target as Element).closest("button")) return;
        event.preventDefault();
        if (!event.repeat) runnerRef.current?.press();
      }}
      onPointerDown={(event) => {
        if (!(event.target as Element).closest("button")) runnerRef.current?.press();
      }}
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
