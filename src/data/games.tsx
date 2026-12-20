interface Game {
  id: string;
  title: string;
  /** One-line summary, shown under the title in the details view. */
  tagline: string;
  /** Full description; paragraphs separated by blank lines. */
  details: string;
  /** Short rules or controls, shown as a list. */
  howToPlay: string[];
  tags: string[];
  /** Screenshot in /public/images/games. */
  image: string;
  githubUrl: string;
  demoUrl: string;
}

const games: Game[] = [
  {
    id: "eggplant-intelligence",
    title: "Eggplant Intelligence",
    tagline: "A deduction puzzle: find every hidden eggplant using logic alone.",
    details: `Eggplant Intelligence is a browser puzzle in the spirit of Sudoku and logic grids. Each level hides eggplants on a colored board, and nothing is shown at the start. You find them by deduction, not by guessing.

There are four levels, from a 5×5 warm-up to an 8×8 expert board, and each has exactly one valid solution. Finishing a level unlocks the next, and progress is saved in the browser.

It is plain HTML, CSS and JavaScript, with no build step and no libraries. The eggplant and heart drawings are embedded as SVG, so the game looks the same on every device.`,
    howToPlay: [
      "Every row, every column and every colored region has exactly one eggplant.",
      "Eggplants never touch, not even diagonally.",
      "Click or tap once to mark a cell with ×. It's only a note and costs nothing.",
      "Double-click or double-tap to uncover a cell. An eggplant scores a point; an empty cell costs one of your 3 lives.",
    ],
    tags: ["JavaScript", "HTML", "CSS", "SVG", "localStorage"],
    image: "eggplant-intelligence.webp",
    githubUrl: "https://github.com/ahmed0saber/eggplant-intelligence",
    demoUrl: "https://ahmed0saber.github.io/eggplant-intelligence/",
  },
  {
    id: "dev-duel",
    title: "Dev Duel",
    tagline: "A card battle against an AI, where machines fight and software concepts are the traps.",
    details: `Dev Duel is a human vs AI card battle. Machines are the bodies on the field, and software engineering concepts are the traps: Git Merge fuses two machines, Git Conflict answers it, and Rate Limiter, Firewall and Deadlock hold your opponent back.

The interface never decides the rules. You and the AI both send actions to the same game engine, which updates the state that the screen draws.

The AI plays by looking ahead: it lists every legal move, simulates each one on a copy of the game, scores the result and picks the best. An AI Debugger tab in the sidebar shows the moves it weighed, their scores and why it chose one.`,
    howToPlay: [
      "Each turn runs Draw, Main, Battle and End phases.",
      "In the Main phase, summon a machine and set traps from your hand.",
      "Fuse compatible machines into stronger frames from the Extra Pool.",
      "Attack in the Battle phase and bring the AI's 8000 HP down to zero.",
    ],
    tags: ["JavaScript", "ES Modules", "Game AI", "HTML", "CSS"],
    image: "dev-duel.webp",
    githubUrl: "https://github.com/ahmed0saber/dev-duel",
    demoUrl: "https://dev-duel.pages.dev/",
  },
  {
    id: "webcam-controlled-racing-game",
    title: "Air Steering Wheel",
    tagline: "An arcade racer you steer by holding an imaginary wheel up to your webcam.",
    details: `Air Steering Wheel is a browser arcade racer with no controller. Hold your hands up as if gripping a steering wheel, and the webcam turns the tilt between your palms into steering. Dodge traffic, collect coins and chase your best score.

Hand tracking runs in the browser with MediaPipe, and the video never leaves your device. A short calibration learns where "straight" is, and smoothing plus a dead zone keep the car from jittering.

The road, cars and coins are drawn on a canvas, and every sound effect is synthesized with the Web Audio API, so there are no image or audio files. No camera? The keyboard works too, and touch screens get on-screen buttons.`,
    howToPlay: [
      "Choose Play with camera, allow access and show both palms to the camera.",
      "Hold the imaginary wheel straight for a second to calibrate, and the race starts.",
      "Turn the wheel left or right to steer.",
      "Or use the keyboard: A/D or arrows to steer, W to speed up, S to brake, Space to pause.",
    ],
    tags: ["JavaScript", "MediaPipe", "Computer Vision", "Canvas", "Web Audio API"],
    image: "webcam-controlled-racing-game.webp",
    githubUrl: "https://github.com/ahmed0saber/webcam-controlled-racing-game",
    demoUrl: "https://webcam-controlled-racing-game.pages.dev/",
  },
];

export type { Game };
export default games;
