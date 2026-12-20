import { sprites } from "./sprites";
import { createVoxelStage, type VoxelBody, type VoxelItem } from "./voxel-stage";

// Rules of the hidden game: the ghost runs, jumps over the hardware and takes
// coins. A heart saves it from one hit. Lengths are in canvas heights.

type Options = {
  canvas: HTMLCanvasElement;
  /** Repeating strip that slides under the ghost. */
  ground: HTMLElement;
  onScore: (score: number) => void;
  onHeart: (held: boolean) => void;
  onEnd: (score: number) => void;
  onSound: (sound: "jump" | "coin" | "heart" | "hit") => void;
};

export type Runner = {
  /** Jumps, or starts a run when none is going on. */
  press: () => void;
  destroy: () => void;
};

const FLOOR = -0.3;
const GRAVITY = 8.6;
const JUMP = 2.75;
const START_SPEED = 0.85;
const TOP_SPEED = 2;
/** Seconds that a press waits for the ghost to land. */
const PRESS_MEMORY = 0.14;
/** Seconds after a hit in which a press does not restart the game. */
const COOLDOWN = 0.6;
/** Seconds without damage after losing the heart. */
const SAFE = 1.2;
const POINTS_PER_LENGTH = 10;
const COIN_POINTS = 25;
const GONE = 3;
const AWAY = -9;
/** Share of the sprite that counts in a collision. */
const FORGIVING = 0.68;

const ghostItem: VoxelItem = { sprite: "ghost", size: 0.2 };
const obstacleItems: VoxelItem[] = [
  { sprite: "server", size: 0.17 },
  { sprite: "phone", size: 0.2 },
  { sprite: "code", size: 0.13 },
  { sprite: "server", size: 0.17 },
  { sprite: "phone", size: 0.2 },
  { sprite: "code", size: 0.13 },
];
const coinItems: VoxelItem[] = Array.from({ length: 5 }, () => ({ sprite: "token", size: 0.1 }));
const heartItem: VoxelItem = { sprite: "heart", size: 0.12 };
const items = [ghostItem, ...obstacleItems, ...coinItems, heartItem];

const boxes = items.map(({ sprite, size }) => {
  const rows = sprites[sprite];
  return { width: (size * rows[0].length) / rows.length, height: size };
});

/** Returns null when the browser has no WebGL2. */
export function createRunner({
  canvas,
  ground,
  onScore,
  onHeart,
  onEnd,
  onSound,
}: Options): Runner | null {
  let phase: "ready" | "running" | "over" = "ready";
  let time = 0;
  let endedAt = -COOLDOWN;
  let pressedAt = -1;
  let safeUntil = 0;
  let rise = 0;
  let height = 0;
  let distance = 0;
  let travelled = 0;
  let coins = 0;
  let spawns = 0;
  let nextSpawn = 0;
  let score = 0;
  let heart = false;

  function reset(bodies: VoxelBody[]) {
    phase = "running";
    // The press that starts the run is not a jump.
    pressedAt = -1;
    distance = 0;
    coins = 0;
    spawns = 0;
    nextSpawn = 0.4;
    score = 0;
    heart = false;
    safeUntil = 0;
    onScore(0);
    onHeart(false);
    bodies[0].rest = 0;
    for (const body of bodies.slice(1)) body.left = AWAY;
  }

  function touches(bodies: VoxelBody[], index: number) {
    const [ghost, other] = [bodies[0], bodies[index]];
    return (
      other.rest === 0 &&
      Math.abs(ghost.left - other.left) < ((boxes[0].width + boxes[index].width) / 2) * FORGIVING &&
      Math.abs(ghost.top - other.top) < ((boxes[0].height + boxes[index].height) / 2) * FORGIVING
    );
  }

  /** Brings a waiting item of the group in from the right. */
  function enter(bodies: VoxelBody[], group: VoxelItem[], left: number, lift: number) {
    const waiting = items.flatMap((item, index) =>
      group.includes(item) && bodies[index].left === AWAY ? [index] : [],
    );
    const index = waiting[Math.floor(Math.random() * waiting.length)];
    if (index === undefined) return;
    const body = bodies[index];
    body.left = left;
    body.top = FLOOR + boxes[index].height / 2 + lift;
    body.burst = 0;
    body.velocity = 0;
    body.rest = 0;
  }

  function spawn(bodies: VoxelBody[], edge: number, speed: number) {
    spawns++;
    enter(bodies, obstacleItems, edge, 0);
    const gap = speed * (0.95 + Math.random() * 0.75);
    nextSpawn = distance + gap;
    if (spawns % 9 === 0 && !heart) enter(bodies, [heartItem], edge + gap / 2, 0.28);
    else if (Math.random() < 0.45) enter(bodies, coinItems, edge, 0.36);
    else if (Math.random() < 0.8) enter(bodies, coinItems, edge + gap / 2, 0.04);
  }

  function step(delta: number, bodies: VoxelBody[]) {
    time += delta;
    const edge = canvas.clientWidth / canvas.clientHeight / 2 + 0.2;
    const ghost = bodies[0];

    if (phase !== "running" && pressedAt >= 0 && time - endedAt > COOLDOWN) reset(bodies);

    const speed = Math.min(START_SPEED + distance * 0.016, TOP_SPEED);
    if (phase === "running") {
      const moved = speed * delta;
      distance += moved;
      travelled += moved;
      if (distance > nextSpawn) spawn(bodies, edge, speed);
      for (const body of bodies.slice(1)) {
        if (body.left !== AWAY) body.left = body.left - moved < -edge ? AWAY : body.left - moved;
      }
    }

    // A press slightly before landing still counts.
    if (phase === "running" && height === 0 && pressedAt >= 0) {
      rise = JUMP;
      pressedAt = -1;
      onSound("jump");
    }
    if (time - pressedAt > PRESS_MEMORY) pressedAt = -1;
    if (rise !== 0 || height > 0) {
      height += rise * delta;
      rise -= GRAVITY * delta;
      if (height <= 0) height = rise = 0;
    }

    const running = phase === "running" && height === 0;
    const bob = Math.abs(Math.sin(time * (running ? 13 : 3))) * (running ? 0.018 : 0.012);
    ghost.left = -edge + 0.2 + Math.min(0.28, edge * 0.35);
    ghost.top = FLOOR + boxes[0].height / 2 + height + bob;
    ghost.yaw = 0.45 + Math.sin(time * 2) * 0.1;
    ghost.pitch = -rise * 0.1 + 0.1;

    bodies.forEach((body, index) => {
      if (index === 0) return;
      const isObstacle = index <= obstacleItems.length;
      body.yaw = isObstacle ? -0.4 : time * 3 + index;
      body.pitch = isObstacle ? 0.15 : 0;
    });

    if (phase === "running") collide(bodies);
    ground.style.transform = `translate3d(${-((travelled * canvas.clientHeight) % 96)}px, 0, 0)`;
  }

  function collide(bodies: VoxelBody[]) {
    for (let index = 1; index < bodies.length; index++) {
      if (!touches(bodies, index)) continue;
      const item = items[index];
      if (obstacleItems.includes(item)) {
        if (time < safeUntil) continue;
        if (heart) {
          heart = false;
          safeUntil = time + SAFE;
          bodies[0].velocity = 9;
          onHeart(false);
          onSound("hit");
          continue;
        }
        phase = "over";
        endedAt = time;
        pressedAt = -1;
        bodies[0].rest = GONE;
        bodies[0].velocity = 9;
        onEnd(score);
        return;
      }
      bodies[index].rest = GONE;
      bodies[index].velocity = 9;
      if (item === heartItem) {
        heart = true;
        onHeart(true);
        onSound("heart");
      } else {
        coins++;
        onSound("coin");
      }
    }
    const total = Math.floor(distance * POINTS_PER_LENGTH) + coins * COIN_POINTS;
    if (total !== score) {
      score = total;
      onScore(score);
    }
  }

  let placed = false;
  const stop = createVoxelStage({
    canvas,
    items,
    layout: "free",
    // The visitor asked for this motion by opening the game.
    still: false,
    onStep(delta, bodies) {
      if (!placed) {
        placed = true;
        for (const body of bodies.slice(1)) body.left = AWAY;
      }
      step(delta, bodies);
    },
  });
  if (!stop) return null;

  return {
    press() {
      pressedAt = time;
    },
    destroy() {
      stop();
      // Browsers keep few WebGL contexts alive; this one is not needed again,
      // unless React only restarts the effect, as it does in development.
      if (!canvas.isConnected) canvas.getContext("webgl2")?.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
