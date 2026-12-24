import { BODY, LEGS_A, LEGS_B, MOUTH_A, PIXEL_COLORS } from "@/lib/avatar-pixels";
import {
  BUILDING_WIDTH,
  buildingKeys,
  buildings,
  fountain,
  isRoad,
  lamps,
  TILE,
  tileNoise,
  tiles,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  type Building,
} from "./world";

// Draws the town once into two images, so that a frame only has to copy them.

const createLayer = (width: number, height: number) => {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return { canvas, ctx: canvas.getContext("2d")! };
};

type Context = CanvasRenderingContext2D;

const rect = (ctx: Context, color: string, x: number, y: number, width: number, height: number) => {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, width, height);
};

const drawGround = (ctx: Context) => {
  tiles.forEach((row, ty) =>
    row.forEach((tile, tx) => {
      const x = tx * TILE;
      const y = ty * TILE;
      const noise = tileNoise(tx, ty);
      const isPaved = (dx: number, dy: number) => isRoad(tx + dx, ty + dy);

      if ((tile === "road" || tile === "lamp") && isPaved(0, 0)) {
        rect(ctx, "#d9c49a", x, y, TILE, TILE);
        rect(ctx, "#c9b287", x + Math.floor(noise * 12), y + Math.floor((noise * 97) % 13), 3, 1);
        rect(ctx, "#e5d3ae", x + Math.floor((noise * 53) % 12), y + Math.floor((noise * 31) % 13), 2, 2);
        const edge = "#b89f72";
        if (!isPaved(0, -1)) rect(ctx, edge, x, y, TILE, 1);
        if (!isPaved(0, 1)) rect(ctx, edge, x, y + TILE - 1, TILE, 1);
        if (!isPaved(-1, 0)) rect(ctx, edge, x, y, 1, TILE);
        if (!isPaved(1, 0)) rect(ctx, edge, x + TILE - 1, y, 1, TILE);
        return;
      }
      if (tile === "water") {
        rect(ctx, "#4aa3df", x, y, TILE, TILE);
        const isWater = (dx: number, dy: number) => tiles[ty + dy][tx + dx] === "water";
        const stone = "#9aa3ad";
        if (!isWater(0, -1)) {
          rect(ctx, stone, x, y, TILE, 4);
          rect(ctx, "#3b8cc4", x, y + 4, TILE, 2);
        }
        if (!isWater(0, 1)) rect(ctx, stone, x, y + TILE - 3, TILE, 3);
        if (!isWater(-1, 0)) rect(ctx, stone, x, y, 3, TILE);
        if (!isWater(1, 0)) rect(ctx, stone, x + TILE - 3, y, 3, TILE);
        return;
      }

      rect(ctx, (tx + ty) % 2 ? "#79b85a" : "#74b356", x, y, TILE, TILE);
      const tuftX = x + 2 + Math.floor(noise * 10);
      const tuftY = y + 3 + Math.floor((noise * 71) % 9);
      if (tile === "flowers") {
        const petals = ["#f7d154", "#f08bb0", "#ffffff"][Math.floor(noise * 1000) % 3];
        rect(ctx, petals, tuftX - 1, tuftY, 3, 1);
        rect(ctx, petals, tuftX, tuftY - 1, 1, 3);
        rect(ctx, "#d98a2b", tuftX, tuftY, 1, 1);
      } else if (noise > 0.5) {
        rect(ctx, "#5f9c46", tuftX, tuftY, 1, 3);
        rect(ctx, "#5f9c46", tuftX + 2, tuftY + 1, 1, 2);
      }
      if (tile === "tree") {
        rect(ctx, "rgba(30, 60, 30, 0.25)", x + 1, y + 12, 14, 3);
        rect(ctx, "#7a5233", x + 6, y + 6, 4, 8);
        rect(ctx, "#5f3f27", x + 9, y + 6, 1, 8);
      }
    }),
  );
};

const drawTreeTop = (ctx: Context, tx: number, ty: number) => {
  const x = tx * TILE;
  const y = (ty - 1) * TILE + 4;
  const [dark, mid, light] =
    tileNoise(ty, tx) > 0.5 ? ["#2f7040", "#3d8a4e", "#57a563"] : ["#38762f", "#4a9340", "#69b058"];
  rect(ctx, dark, x + 3, y, 10, 20);
  rect(ctx, dark, x + 1, y + 3, 14, 14);
  rect(ctx, mid, x + 3, y + 1, 9, 14);
  rect(ctx, mid, x + 2, y + 4, 11, 9);
  rect(ctx, light, x + 4, y + 3, 4, 3);
  rect(ctx, light, x + 9, y + 7, 2, 2);
  rect(ctx, light, x + 4, y + 10, 2, 2);
};

const windowsOf = ({ x, y }: Building) =>
  [6, BUILDING_WIDTH * TILE - 22].map((dx) => ({ x: x * TILE + dx, y: y * TILE + 40 }));

const drawBuilding = (ctx: Context, building: Building) => {
  const x = building.x * TILE;
  const y = building.y * TILE;
  const width = BUILDING_WIDTH * TILE;
  const { color, style } = building;
  const wall = { house: "#efe0c4", shop: "#e4e7ec", hall: "#ece9e1" }[style];

  rect(ctx, "rgba(30, 60, 30, 0.25)", x + 2, y + 63, width, 3);
  rect(ctx, wall, x + 2, y + 28, width - 4, 36);
  rect(ctx, "rgba(0, 0, 0, 0.12)", x + 2, y + 28, width - 4, 4);
  rect(ctx, "#8c8478", x + 2, y + 61, width - 4, 3);

  if (style === "house") {
    rect(ctx, "#9c5a44", x + 58, y, 8, 14); // Chimney
    // A sloped roof, wider at the bottom
    for (let row = 0; row < 28; row++) {
      const inset = Math.max(0, 9 - Math.floor(row / 3));
      rect(ctx, color, x + inset, y + 4 + row, width - inset * 2, 1);
      if (row % 6 === 5) rect(ctx, "rgba(0, 0, 0, 0.18)", x + inset, y + 4 + row, width - inset * 2, 1);
    }
    rect(ctx, "rgba(255, 255, 255, 0.25)", x + 9, y + 4, width - 18, 2);
  } else if (style === "shop") {
    rect(ctx, wall, x + 2, y + 6, width - 4, 24);
    rect(ctx, "#8c929c", x, y + 4, width, 4);
    rect(ctx, color, x + 12, y + 11, width - 24, 11); // Sign
    rect(ctx, "rgba(255, 255, 255, 0.75)", x + 24, y + 16, width - 48, 2);
    // A striped awning
    for (let stripe = 0; stripe < 10; stripe++) {
      rect(ctx, stripe % 2 ? "#ffffff" : color, x + stripe * 8, y + 26, 8, 8);
      rect(ctx, stripe % 2 ? "#ffffff" : color, x + stripe * 8 + 1, y + 34, 6, 2);
    }
  } else {
    // A triangular front on columns
    for (let row = 0; row < 24; row++) {
      const inset = Math.max(0, 36 - Math.floor(row * 1.7));
      rect(ctx, color, x + inset, y + 2 + row, width - inset * 2, 1);
    }
    rect(ctx, "rgba(255, 255, 255, 0.8)", x + width / 2 - 4, y + 14, 8, 8);
    rect(ctx, "#ffffff", x, y + 26, width, 5);
    for (const column of [1, 23, 52, 74]) {
      rect(ctx, "#ffffff", x + column, y + 31, 5, 30);
      rect(ctx, "#c9c6bd", x + column + 4, y + 31, 1, 30);
    }
  }

  for (const window of windowsOf(building)) {
    rect(ctx, "#ffffff", window.x, window.y, 16, 14);
    rect(ctx, "#7fb9de", window.x + 1, window.y + 1, 14, 12);
    rect(ctx, "#ffffff", window.x + 7, window.y, 2, 14);
  }

  const doorX = x + 2 * TILE;
  rect(ctx, "#5f3f27", doorX, y + 42, TILE, 22);
  rect(ctx, "#8a5a36", doorX + 2, y + 44, TILE - 4, 20);
  rect(ctx, "#f2c14e", doorX + 11, y + 54, 2, 2);
};

const drawLamp = (ctx: Context, tx: number, ty: number) => {
  const x = tx * TILE;
  const y = ty * TILE;
  rect(ctx, "#3b3f4a", x + 7, y - 6, 2, 20);
  rect(ctx, "#3b3f4a", x + 5, y + 13, 6, 2);
  rect(ctx, "#3b3f4a", x + 5, y - 12, 6, 7);
  rect(ctx, "#ffe9a8", x + 6, y - 11, 4, 5);
};

/** Lit windows and street lamps, on top of the darkness. */
const drawLights = (ctx: Context) => {
  for (const key of buildingKeys) {
    for (const { x, y } of windowsOf(buildings[key])) {
      rect(ctx, "#ffd97a", x + 1, y + 1, 6, 12);
      rect(ctx, "#ffd97a", x + 9, y + 1, 6, 12);
      rect(ctx, "rgba(255, 210, 110, 0.12)", x - 4, y - 4, 24, 22);
    }
  }
  for (const lamp of lamps) {
    const x = lamp.x * TILE + 8;
    const y = lamp.y * TILE - 8;
    const glow = ctx.createRadialGradient(x, y, 2, x, y, 44);
    glow.addColorStop(0, "rgba(255, 220, 130, 0.55)");
    glow.addColorStop(1, "rgba(255, 220, 130, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(x - 44, y - 44, 88, 88);
    rect(ctx, "#fff3c9", x - 2, y - 3, 4, 5);
  }
};

const drawFountain = (ctx: Context) => {
  const x = (fountain.x + fountain.width / 2) * TILE;
  const y = (fountain.y + fountain.height / 2) * TILE;
  rect(ctx, "#3b8cc4", x - 11, y + 8, 22, 3);
  rect(ctx, "#7d8791", x - 9, y + 2, 18, 7);
  rect(ctx, "#b9c1c9", x - 11, y - 1, 22, 4);
  rect(ctx, "#9aa3ad", x - 3, y - 9, 6, 8);
  // Falling water
  rect(ctx, "#cfeaff", x - 1, y - 16, 2, 7);
  for (const side of [-1, 1]) {
    rect(ctx, "#cfeaff", x + side * 3 - 1, y - 15, 2, 3);
    rect(ctx, "#cfeaff", x + side * 5 - 1, y - 13, 2, 5);
    rect(ctx, "#cfeaff", x + side * 7 - 1, y - 9, 2, 8);
  }
};

const NIGHT = "rgba(13, 17, 52, 0.58)";

export interface TownImages {
  /** Everything the character walks in front of. */
  ground: HTMLCanvasElement;
  /** Tree tops, which cover the character. */
  above: HTMLCanvasElement;
}

/** The town by day, or by night for the dark theme. */
export const drawTown = (night: boolean): TownImages => {
  const width = WORLD_WIDTH * TILE;
  const height = WORLD_HEIGHT * TILE;
  const ground = createLayer(width, height);
  const above = createLayer(width, height);

  drawGround(ground.ctx);
  for (const key of buildingKeys) drawBuilding(ground.ctx, buildings[key]);
  drawFountain(ground.ctx);
  for (const lamp of lamps) drawLamp(ground.ctx, lamp.x, lamp.y);
  tiles.forEach((row, y) => row.forEach((tile, x) => tile === "tree" && drawTreeTop(above.ctx, x, y)));

  if (night) {
    rect(ground.ctx, NIGHT, 0, 0, width, height);
    drawLights(ground.ctx);
    // Darkens the trees only, not the empty space between them.
    above.ctx.globalCompositeOperation = "source-atop";
    rect(above.ctx, NIGHT, 0, 0, width, height);
  }
  return { ground: ground.canvas, above: above.canvas };
};

export const SPRITE_WIDTH = 12;
export const SPRITE_HEIGHT = 16;

export type Facing = "front" | "back";

/** The character standing and in mid-stride, seen from the front and the back. */
export const drawSprites = (): Record<Facing, HTMLCanvasElement[]> => {
  const draw = (legs: string[], back: boolean) => {
    const { canvas, ctx } = createLayer(SPRITE_WIDTH, SPRITE_HEIGHT);
    // From the back, the face is hair.
    const body = back ? BODY.map((row, y) => (y < 8 ? row.replace(/[SGE]/g, "H") : row)) : BODY;
    const paint = (rows: string[], top: number) =>
      rows.forEach((row, y) =>
        [...row].forEach((pixel, x) => pixel !== "." && rect(ctx, PIXEL_COLORS[pixel], x, top + y, 1, 1)),
      );
    paint(body, 0);
    if (!back) paint(MOUTH_A, 7);
    paint(legs, 13);
    return canvas;
  };
  return {
    front: [draw(LEGS_A, false), draw(LEGS_B, false)],
    back: [draw(LEGS_A, true), draw(LEGS_B, true)],
  };
};
