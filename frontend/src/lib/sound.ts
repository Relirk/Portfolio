import { drawEffect, effects, SAMPLE_RATE, type Effect } from "./chiptune";

// Plays the music and the effects of the hidden game. Everything is ready
// before the run, so that sound costs nothing while the game draws.

export type Sound = {
  /** Call on every press: browsers only allow sound after one. */
  unlock: () => void;
  play: (effect: Effect) => void;
  /** Starts the music from the beginning. */
  startMusic: () => void;
  stopMusic: () => void;
  mute: (muted: boolean) => void;
  destroy: () => void;
};

function toBuffer(samples: Float32Array<ArrayBuffer>) {
  const buffer = new AudioBuffer({ length: samples.length, sampleRate: SAMPLE_RATE });
  buffer.copyToChannel(samples, 0);
  return buffer;
}

const silence: Sound = {
  unlock() {},
  play() {},
  startMusic() {},
  stopMusic() {},
  mute() {},
  destroy() {},
};

export function createSound(muted: boolean): Sound {
  // Without Web Audio the game still runs, only silent.
  if (!("AudioContext" in window)) return silence;

  const worker = new Worker(new URL("./chiptune.worker.ts", import.meta.url));
  const music = new Promise<AudioBuffer>((done) => {
    worker.onmessage = ({ data }: MessageEvent<Float32Array<ArrayBuffer>>) => done(toBuffer(data));
  });
  const drawn = new Map(
    (Object.keys(effects) as Effect[]).map((name) => [name, toBuffer(drawEffect(name))]),
  );
  // Opening the sound card can take long, so it happens before the run.
  const context = new AudioContext();
  const master = context.createGain();
  master.gain.value = muted ? 0 : 1;
  master.connect(context.destination);
  let playing: { source: AudioBufferSourceNode; gain: GainNode } | null = null;
  /** Grows with each start and stop, so a late start knows it is not wanted. */
  let turn = 0;

  function unlock() {
    if (!document.hidden && context.state !== "running") context.resume();
  }

  function stopMusic() {
    turn++;
    if (!playing) return;
    playing.gain.gain.setTargetAtTime(0, context.currentTime, 0.04);
    playing.source.stop(context.currentTime + 0.3);
    playing = null;
  }

  // The game stops in a hidden tab, and so does its sound.
  function onVisibility() {
    if (document.hidden) context.suspend();
    else context.resume();
  }
  document.addEventListener("visibilitychange", onVisibility);

  return {
    unlock,
    stopMusic,
    async startMusic() {
      stopMusic();
      const mine = turn;
      const buffer = await music;
      if (mine !== turn) return;
      const source = context.createBufferSource();
      const gain = context.createGain();
      gain.gain.value = 0.55;
      source.buffer = buffer;
      source.loop = true;
      source.connect(gain).connect(master);
      source.start();
      playing = { source, gain };
    },
    play(effect) {
      const source = context.createBufferSource();
      source.buffer = drawn.get(effect)!;
      source.connect(master);
      source.start();
    },
    mute(value) {
      master.gain.setTargetAtTime(value ? 0 : 1, context.currentTime, 0.01);
    },
    destroy() {
      turn++;
      worker.terminate();
      document.removeEventListener("visibilitychange", onVisibility);
      context.close();
    },
  };
}
