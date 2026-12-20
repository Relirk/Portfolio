// Music and effects of the hidden game, made from plain waves: no audio files.
// This file only works out the samples; sound.ts plays them.

export type Effect = "jump" | "coin" | "heart" | "hit" | "over" | "record";

type Wave = "lead" | "thin" | "triangle" | "sine";

type Tone = {
  wave: Wave;
  /** In hertz. */
  pitch: number;
  /** Pitch at the end, when it slides. */
  slide?: number;
  /** Start and length, in seconds. */
  at: number;
  length: number;
  volume: number;
};

export const SAMPLE_RATE = 44_100;
/** Length of a sixteenth note, in seconds: 150 beats a minute. */
const STEP = 0.1;
const BAR = 16;
const TABLE_SIZE = 2048;
/** Samples that a note takes to reach its volume. */
const ATTACK = 200;

// One line per bar: the chord, then the melody as note and length in sixteenths.
const song = [
  "Am | A4 2, C5 2, E5 4, D5 2, C5 2, D5 2, E5 2",
  "F  | F5 3, E5 3, C5 2, A4 6, - 2",
  "C  | G4 2, C5 2, E5 4, G5 2, E5 2, C5 2, E5 2",
  "G  | D5 6, B4 2, G4 2, B4 2, D5 4",
  "Am | A4 2, C5 2, E5 4, D5 2, C5 2, D5 2, E5 2",
  "F  | A5 3, G5 3, F5 2, E5 2, F5 2, C5 4",
  "G  | B4 2, D5 2, G5 4, F5 2, E5 2, D5 2, B4 2",
  "E  | E5 6, G#4 2, B4 2, D5 2, E5 4",
  "F  | A5 4, C6 4, A5 2, F5 2, C5 4",
  "G  | B5 4, D6 4, B5 2, G5 2, D5 4",
  "Am | C6 3, B5 3, A5 2, E5 4, A5 4",
  "C  | G5 3, E5 3, C5 2, E5 4, G5 4",
  "F  | A5 2, G5 2, F5 2, A5 2, C6 4, A5 4",
  "G  | B5 2, A5 2, G5 2, B5 2, D6 4, B5 4",
  "Am | C6 3, B5 3, A5 2, B5 2, C6 2, D6 2, C6 2",
  "E  | B5 6, G#5 2, E5 2, G#5 2, B5 4",
];

/** Notes of each chord, from the bass up. */
const chords: Record<string, string[]> = {
  Am: ["A2", "A3", "C4", "E4"],
  F: ["F2", "A3", "C4", "F4"],
  C: ["C3", "G3", "C4", "E4"],
  G: ["G2", "G3", "B3", "D4"],
  E: ["E2", "G#3", "B3", "E4"],
};

const NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

/** "A4" is 440 Hz. */
function pitchOf(note: string) {
  const semitones = NAMES.indexOf(note.slice(0, -1)) - 9 + (Number(note.slice(-1)) - 4) * 12;
  return 440 * 2 ** (semitones / 12);
}

/** One turn of a wave made of the given harmonics; few of them keep it soft. */
function waveTable(harmonics: number, level: (n: number) => { sine?: number; cosine?: number }) {
  const table = new Float32Array(TABLE_SIZE);
  for (let n = 1; n <= harmonics; n++) {
    const { sine = 0, cosine = 0 } = level(n);
    for (let index = 0; index < TABLE_SIZE; index++) {
      const angle = (2 * Math.PI * n * index) / TABLE_SIZE;
      table[index] += sine * Math.sin(angle) + cosine * Math.cos(angle);
    }
  }
  return table;
}

/** Rectangular wave of old consoles; the share of time it stays up is its timbre. */
function pulse(share: number) {
  return waveTable(14, (n) => ({
    sine: (2 / (n * Math.PI)) * (1 - Math.cos(2 * Math.PI * n * share)),
    cosine: (2 / (n * Math.PI)) * Math.sin(2 * Math.PI * n * share),
  }));
}

function createWaves(): Record<Wave, Float32Array> {
  return {
    lead: pulse(0.25),
    thin: pulse(0.125),
    triangle: waveTable(9, (n) => ({ cosine: n % 2 ? 8 / (n * Math.PI) ** 2 : 0 })),
    sine: waveTable(1, () => ({ sine: 1 })),
  };
}

let waves: ReturnType<typeof createWaves> | undefined;

/** Short attack, then a fall to silence, so no note ends in a click. */
function envelope(passed: number) {
  return passed < 0.7 ? 1 - (passed / 0.7) * 0.4 : 0.6 * (1 - (passed - 0.7) / 0.3);
}

/** Adds a note to the samples; what passes the end falls on the beginning. */
function addTone(samples: Float32Array, { wave, pitch, slide = pitch, at, length, volume }: Tone) {
  waves ??= createWaves();
  const table = waves[wave];
  const start = Math.round(at * SAMPLE_RATE);
  const count = Math.round(length * SAMPLE_RATE);
  const bend = (slide / pitch) ** (1 / count);
  let advance = (pitch * TABLE_SIZE) / SAMPLE_RATE;
  let phase = 0;
  for (let index = 0; index < count; index++) {
    const attack = Math.min(index / ATTACK, 1);
    samples[(start + index) % samples.length] +=
      table[phase | 0] * attack * envelope(index / count) * volume;
    phase = (phase + advance) % TABLE_SIZE;
    advance *= bend;
  }
}

/** Adds filtered noise, for drums and crashes. The cutoff goes up to 7 kHz. */
function addNoise(
  samples: Float32Array,
  kind: "low" | "band" | "high",
  cutoff: number,
  { at, length, volume }: Pick<Tone, "at" | "length" | "volume">,
) {
  const start = Math.round(at * SAMPLE_RATE);
  const count = Math.round(length * SAMPLE_RATE);
  const turn = 2 * Math.sin((Math.PI * cutoff) / SAMPLE_RATE);
  const out = { low: 0, band: 0, high: 0 };
  for (let index = 0; index < count; index++) {
    out.low += turn * out.band;
    out.high = Math.random() * 2 - 1 - out.low - out.band;
    out.band += turn * out.high;
    samples[(start + index) % samples.length] += out[kind] * envelope(index / count) * volume;
  }
}

function addBar(samples: Float32Array, bar: number) {
  const [name, melody] = song[bar].split("|").map((part) => part.trim());
  const [root, ...chord] = chords[name].map(pitchOf);
  const time = (step: number) => (bar * BAR + step) * STEP;

  let step = 0;
  for (const part of melody.split(", ")) {
    const [note, steps] = part.split(" ");
    const length = Number(steps) * STEP;
    if (note !== "-") {
      const lead = { wave: "lead", pitch: pitchOf(note), length } as const;
      addTone(samples, { ...lead, at: time(step), volume: 0.2 });
      // An echo, as consoles did.
      addTone(samples, { ...lead, at: time(step + 3), volume: 0.05 });
    }
    step += Number(steps);
  }

  for (let beat = 0; beat < BAR; beat++) {
    const at = time(beat);
    const high = chord[[0, 1, 2, 1][beat % 4]] * 2;
    addTone(samples, { wave: "thin", pitch: high, at, length: STEP * 0.9, volume: 0.05 });
    if (beat % 2 === 0) {
      const bass = beat % 4 === 0 ? root : root * 2;
      addTone(samples, { wave: "triangle", pitch: bass, at, length: STEP * 1.8, volume: 0.34 });
      addNoise(samples, "high", 6500, { at, length: 0.04, volume: beat % 4 === 0 ? 0.04 : 0.07 });
    }
    if (beat === 0 || beat === 6 || beat === 8) {
      addTone(samples, { wave: "sine", pitch: 160, slide: 42, at, length: 0.14, volume: 0.5 });
    }
    if (beat === 4 || beat === 12) {
      addNoise(samples, "band", 1900, { at, length: 0.13, volume: 0.3 });
      addTone(samples, { wave: "triangle", pitch: 210, slide: 120, at, length: 0.08, volume: 0.2 });
    }
    // A drum roll announces each half of the song.
    if (bar % 8 === 7 && beat > 12) {
      addNoise(samples, "band", 1900, { at, length: 0.09, volume: 0.22 });
    }
  }
}

/** The whole song, which loops without a seam. Slow: run it in the worker. */
export function drawMusic() {
  const samples = new Float32Array(song.length * BAR * STEP * SAMPLE_RATE);
  for (let bar = 0; bar < song.length; bar++) addBar(samples, bar);
  return samples;
}

/** Notes one after the other, each with the same length. */
function run(notes: string, length: number, volume: number): Omit<Tone, "at">[] {
  return notes
    .split(" ")
    .map((note) => ({ wave: "lead", pitch: pitchOf(note), length, volume }));
}

export const effects: Record<Effect, Omit<Tone, "at">[]> = {
  jump: [{ wave: "lead", pitch: 250, slide: 640, length: 0.14, volume: 0.13 }],
  coin: [...run("B5", 0.07, 0.15), ...run("E6", 0.24, 0.15)],
  heart: [...run("E5 G5 C6", 0.07, 0.16), ...run("E6", 0.28, 0.16)],
  hit: [{ wave: "lead", pitch: 420, slide: 90, length: 0.28, volume: 0.2 }],
  over: [...run("E5 D5 C5 B4", 0.13, 0.17), ...run("A4", 0.6, 0.17)],
  record: [...run("A4 C5 E5 A5 C6", 0.09, 0.17), ...run("E6", 0.6, 0.17)],
};

export function drawEffect(effect: Effect) {
  const seconds = effects[effect].reduce((sum, { length }) => sum + length, 0);
  const samples = new Float32Array(Math.round(seconds * SAMPLE_RATE));
  let at = 0;
  for (const tone of effects[effect]) {
    addTone(samples, { ...tone, at });
    at += tone.length;
  }
  if (effect === "hit" || effect === "over") {
    addNoise(samples, "low", 1400, { at: 0, length: 0.25, volume: 0.3 });
  }
  return samples;
}
