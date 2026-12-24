import type { SectionKey } from "@/lib/portfolio";
import { drawSprites, drawTown, SPRITE_HEIGHT, SPRITE_WIDTH, type Facing, type TownImages } from "./draw";
import {
  buildingKeys,
  buildings,
  doorOf,
  isSolid,
  start,
  TILE,
  tiles,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from "./world";

/** Game pixels per second. */
const SPEED = 92;
const STEP_SECONDS = 0.14;

// The part of the character that bumps into things: its feet.
const FEET_WIDTH = 8;
const FEET_HEIGHT = 5;

export interface GameOptions {
  canvas: HTMLCanvasElement;
  /** Holds the buildings' names, and is moved along with the town. */
  labels: HTMLElement;
  /** Where the visitor wants to go: each axis from -1 to 1. */
  direction: { x: number; y: number };
  /** Called when the character reaches or leaves the front of a door. */
  onNear: (key: SectionKey | null) => void;
  /** Called when the character walks into a door. */
  onEnter: (key: SectionKey) => void;
}

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));

/** Runs the game until the returned function is called. */
export const startGame = ({ canvas, labels, direction, onNear, onEnter }: GameOptions) => {
  const ctx = canvas.getContext("2d")!;
  const sprites = drawSprites();
  const towns = new Map<boolean, TownImages>();
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // The middle of the character's feet.
  const player = { x: (start.x + 0.5) * TILE, y: (start.y + 0.9) * TILE };
  let facing: Facing = "front";
  let flipped = false;
  let walkingFor = 0;
  let near: SectionKey | null = null;
  // After a door opened, wait for a new press before opening it again.
  let mayEnter = true;

  let width = 0;
  let height = 0;
  let zoom = 1;
  let pixelRatio = 1;

  const resize = () => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    // Whole numbers keep every pixel of the drawing the same size.
    zoom = Math.max(2, Math.round(Math.min(width / 320, height / 208)));
    labels.style.setProperty("--zoom", String(zoom));
  };

  const blocked = (x: number, y: number) => {
    const left = Math.floor((x - FEET_WIDTH / 2) / TILE);
    const right = Math.floor((x + FEET_WIDTH / 2 - 0.01) / TILE);
    const top = Math.floor((y - FEET_HEIGHT) / TILE);
    const bottom = Math.floor((y - 0.01) / TILE);
    return isSolid(left, top) || isSolid(right, top) || isSolid(left, bottom) || isSolid(right, bottom);
  };

  const move = (seconds: number) => {
    const { x: dx, y: dy } = direction;
    const strength = Math.hypot(dx, dy);
    if (strength < 0.2) {
      walkingFor = 0;
      mayEnter = true;
      return;
    }
    walkingFor += seconds;
    if (Math.abs(dy) > Math.abs(dx)) facing = dy < 0 ? "back" : "front";
    else facing = "front";
    if (dx !== 0) flipped = dx < 0;

    const distance = (SPEED * seconds) / Math.max(1, strength);
    // One axis at a time, to slide along walls.
    const x = player.x + dx * distance;
    if (!blocked(x, player.y)) player.x = x;
    const y = player.y + dy * distance;
    if (!blocked(player.x, y)) {
      player.y = y;
    } else if (dy < 0 && mayEnter && near) {
      const door = doorOf(buildings[near]);
      if (Math.floor(player.x / TILE) === door.x && Math.floor((y - FEET_HEIGHT) / TILE) === door.y) {
        mayEnter = false;
        onEnter(near);
      }
    }
  };

  const updateNear = () => {
    const tileX = Math.floor(player.x / TILE);
    const tileY = Math.floor((player.y - 1) / TILE);
    const found =
      buildingKeys.find((key) => {
        const door = doorOf(buildings[key]);
        return Math.abs(tileX - door.x) <= 1 && tileY > door.y && tileY <= door.y + 2;
      }) ?? null;
    if (found === near) return;
    near = found;
    onNear(found);
  };

  const draw = (time: number) => {
    const night = !document.documentElement.classList.contains("light");
    if (!towns.has(night)) towns.set(night, drawTown(night));
    const { ground, above } = towns.get(night)!;

    const scale = zoom * pixelRatio;
    const viewWidth = canvas.width / scale;
    const viewHeight = canvas.height / scale;
    // Follows the character and stops at the edges of the town. A screen
    // larger than the town shows it in the middle.
    const follow = (position: number, view: number, world: number) =>
      view >= world ? (world - view) / 2 : clamp(position - view / 2, 0, world - view);
    const snap = (value: number) => Math.round(value * scale) / scale;
    const cameraX = snap(follow(player.x, viewWidth, WORLD_WIDTH * TILE));
    const cameraY = snap(follow(player.y - 8, viewHeight, WORLD_HEIGHT * TILE));

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = night ? "#1b2f33" : "#38762f";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(scale, 0, 0, scale, -cameraX * scale, -cameraY * scale);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(ground, 0, 0);

    // Ripples
    ctx.fillStyle = night ? "rgba(190, 215, 255, 0.35)" : "rgba(255, 255, 255, 0.6)";
    const phase = reducedMotion ? 0 : Math.floor(time / 600);
    tiles.forEach((row, y) =>
      row.forEach((tile, x) => {
        if (tile !== "water" || (x + y * 2 + phase) % 3) return;
        ctx.fillRect(x * TILE + 5, y * TILE + 8, 5, 1);
      }),
    );

    const stride = Math.floor(walkingFor / STEP_SECONDS) % 2;
    const left = snap(player.x - SPRITE_WIDTH / 2);
    const top = snap(player.y - SPRITE_HEIGHT);
    ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
    ctx.fillRect(left + 1, top + SPRITE_HEIGHT - 1, SPRITE_WIDTH - 2, 2);
    ctx.save();
    ctx.translate(left + (flipped ? SPRITE_WIDTH : 0), top - stride);
    if (flipped) ctx.scale(-1, 1);
    ctx.drawImage(sprites[facing][stride], 0, 0);
    ctx.restore();

    ctx.drawImage(above, 0, 0);
    labels.style.transform = `translate(${-cameraX * zoom}px, ${-cameraY * zoom}px)`;
    labels.style.visibility = "visible";
  };

  let frame = 0;
  let lastTime = 0;
  // Browsers stop calling this while the tab is hidden, which pauses the game.
  const loop = (time: number) => {
    // A long frame never moves the character more than a few pixels, so it
    // can't pass through a wall.
    move(Math.min((time - lastTime) / 1000, 0.05));
    lastTime = time;
    updateNear();
    draw(time);
    frame = requestAnimationFrame(loop);
  };

  const observer = new ResizeObserver(() => {
    resize();
    draw(lastTime);
  });
  resize();
  observer.observe(canvas);
  frame = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
  };
};
