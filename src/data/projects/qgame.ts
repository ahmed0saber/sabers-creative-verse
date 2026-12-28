import type { Project } from "@/types/Project";

const qgame: Project = {
  id: "5",
  title: "QGame",
  highlights: ["Micro-Frontends", "11+ Games"],
  description:
    "A free browser game platform with 11 educational games in math, vocabulary, memory and puzzles. Nothing to install and no sign-up.",
  details: `QGame is a free platform of educational games that you play in the browser. It has 11 games in four subjects: Mathematics, Vocabulary, Memory and Puzzle. They range from Math Challenge, Tech Scramble and Simon to Sudoku, 2048, Connect 4 and Card Battle. Each game has its own rules and scoring:

Math Challenge gives timed equations, with levels and answer streaks.
Memory Match offers three grid sizes and three card themes.
Card Battle is a turn-based fight with elemental cards, gold, experience and levels.

The layout adapts to any screen, so the games work on desktop, tablet and phone.

I built it as a micro-frontend architecture on a static site with plain HTML, CSS and JavaScript. There is no framework and no build step. Each game lives in its own repository and is published separately to GitHub Pages as a Web Component, with its styles kept in Shadow DOM. When you open a game, the platform loads that game's script based on the URL. The catalog is generated from a single JSON file, so adding a game only takes a new entry and a thumbnail. The site is hosted on Cloudflare Pages.`,
  tags: [
    "Web Components",
    "Micro-Frontends",
    "JavaScript",
    "HTML & CSS",
    "Shadow DOM",
    "GitHub Pages",
    "Cloudflare Pages",
  ],
  images: [
    "qgame/01-overview.webp",
    "qgame/02-catalog.webp",
    "qgame/03-play.webp",
    "qgame/04-mobile.webp",
    "qgame/05-architecture.webp",
  ],
  demoUrl: "https://qgame.pages.dev",
  githubUrl: "https://github.com/ahmed0saber/qgame",
  story: `As a software developer passionate about gaming, I've always wanted to build something that blends entertainment with technical depth. After reading the book: "Micro Frontends In Action", I became inspired to apply the concept in a real-world project, and that's how QGame was born.

QGame is an online game platform that hosts a growing collection of word, math, and memory games, each game is designed to sharpen the mind and provide meaningful play. But beyond the gameplay, the platform itself is an architectural experiment. I built QGame as a microfrontend-driven system, where each game is developed as a standalone web component that can be loaded at runtime.

This approach gave me the flexibility to update, deploy, or maintain each game independently without touching the core platform. Want to release a new game or patch a bug? Just redeploy the game's own repository, with no need to rebuild or redeploy the entire platform.

Building QGame was a technically enriching experience. I explored various microfrontend integration strategies and gained insight into how each approach impacts performance and SEO. I also learned how to manage cross-repo versioning effectively and facilitate state communication between isolated components.

QGame isn't just a playground for users, it's also a playground for architectural experimentation. My hope is that it brings joy to players while inspiring developers to explore modular frontend systems in practice.`,
};

export default qgame;
