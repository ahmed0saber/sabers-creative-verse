import type { SectionKey } from "@/lib/portfolio";

// The town: its roads, water and buildings. All positions are in tiles.

/** Size of a tile in the game's own pixels, before zooming. */
export const TILE = 16;
export const WORLD_WIDTH = 58;
export const WORLD_HEIGHT = 37;

export const BUILDING_WIDTH = 5;
export const BUILDING_HEIGHT = 4;

interface Area {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Building {
  x: number;
  y: number;
  style: "house" | "shop" | "hall";
  /** Color of the roof or awning. */
  color: string;
}

// The type makes sure a section added to the catalog gets a building here.
export const buildings: Record<SectionKey, Building> = {
  // North street
  education: { x: 4, y: 4, style: "hall", color: "#2f6fd0" },
  certifications: { x: 13, y: 3, style: "hall", color: "#1f8a7d" },
  skills: { x: 22, y: 4, style: "house", color: "#5b55d6" },
  "open-source": { x: 31, y: 3, style: "house", color: "#2f8f4e" },
  "build-your-own-x": { x: 40, y: 4, style: "house", color: "#7a6a5c" },
  games: { x: 49, y: 3, style: "shop", color: "#d0407f" },
  // Around the square
  journey: { x: 4, y: 14, style: "house", color: "#c26a1e" },
  "quick-facts": { x: 13, y: 15, style: "shop", color: "#1f7fb8" },
  projects: { x: 40, y: 15, style: "hall", color: "#7c4ddb" },
  experience: { x: 49, y: 14, style: "house", color: "#1e8a63" },
  // South street
  books: { x: 4, y: 26, style: "hall", color: "#96631a" },
  articles: { x: 13, y: 25, style: "house", color: "#6b8420" },
  youtube: { x: 22, y: 26, style: "shop", color: "#d63b3b" },
  faq: { x: 31, y: 25, style: "house", color: "#a93fb8" },
  connect: { x: 40, y: 26, style: "shop", color: "#cc3558" },
};

export const buildingKeys = Object.keys(buildings) as SectionKey[];

/** The tile of a building's door, in its bottom row. */
export const doorOf = ({ x, y }: Building) => ({ x: x + 2, y: y + BUILDING_HEIGHT - 1 });

const streets = [10, 21, 32]; // The first of each street's two rows.

const roads: Area[] = [
  ...streets.map((y) => ({ x: 3, y, width: 52, height: 2 })),
  ...[10, 28, 46].map((x) => ({ x, y: 10, width: 2, height: 24 })),
  // The square
  { x: 22, y: 14, width: 14, height: 6 },
  // From every door down to its street
  ...buildingKeys.map((key) => {
    const door = doorOf(buildings[key]);
    return { x: door.x, y: door.y + 1, width: 1, height: streets.find((y) => y > door.y)! - door.y - 1 };
  }),
];

export const fountain: Area = { x: 27, y: 15, width: 4, height: 3 };

const water: Area[] = [
  fountain,
  { x: 50, y: 25, width: 5, height: 5 }, // Pond
];

export const lamps = [
  { x: 22, y: 14 }, { x: 35, y: 14 }, { x: 22, y: 19 }, { x: 35, y: 19 },
  { x: 12, y: 12 }, { x: 45, y: 12 }, { x: 12, y: 23 }, { x: 45, y: 23 }, { x: 27, y: 31 },
];

export const start = { x: 29, y: 20 };

const contains = (area: Area, x: number, y: number) =>
  x >= area.x && x < area.x + area.width && y >= area.y && y < area.y + area.height;

/** Whether the tile is paved, also under a lamp. */
export const isRoad = (x: number, y: number) =>
  tiles[y]?.[x] !== "water" && roads.some((area) => contains(area, x, y));

export type Tile = "grass" | "flowers" | "tree" | "road" | "water" | "building" | "lamp";

/** A number from 0 to 1 that is always the same for a tile. */
export const tileNoise = (x: number, y: number) => {
  const value = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return value - Math.floor(value);
};

const chooseTile = (x: number, y: number): Tile => {
  if (lamps.some((lamp) => lamp.x === x && lamp.y === y)) return "lamp";
  if (water.some((area) => contains(area, x, y))) return "water";
  if (buildingKeys.some((key) => contains({ ...buildings[key], width: BUILDING_WIDTH, height: BUILDING_HEIGHT }, x, y))) {
    return "building";
  }
  if (roads.some((area) => contains(area, x, y))) return "road";
  // A forest around the town, and some trees and flowers in it. Trees keep
  // away from buildings and streets, so they never cover a name or a road.
  const noise = tileNoise(x, y);
  const edge = Math.min(x, y, WORLD_WIDTH - 1 - x, WORLD_HEIGHT - 1 - y);
  if (edge === 0 || (edge === 1 && noise < 0.6)) return "tree";
  const nearBuilding = buildingKeys.some((key) =>
    contains({ x: buildings[key].x - 1, y: buildings[key].y - 2, width: BUILDING_WIDTH + 2, height: BUILDING_HEIGHT + 3 }, x, y),
  );
  const nearRoad = roads.some((area) => contains(area, x, y - 1));
  if (!nearBuilding && !nearRoad && noise < 0.22) return "tree";
  return noise > 0.86 ? "flowers" : "grass";
};

export const tiles: Tile[][] = Array.from({ length: WORLD_HEIGHT }, (_, y) =>
  Array.from({ length: WORLD_WIDTH }, (_, x) => chooseTile(x, y)),
);

const solidTiles = new Set<Tile>(["tree", "water", "building", "lamp"]);

/** Whether the tile blocks the way. Everything outside the map does. */
export const isSolid = (x: number, y: number) => {
  const tile = tiles[y]?.[x];
  return !tile || solidTiles.has(tile);
};
