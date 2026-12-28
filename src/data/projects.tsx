import { productionUrl } from "@/data/profile";
import { Project } from "@/types/Project";

const projects: Project[] = [
  {
    id: "1",
    title: "Intern2Grow",
    highlights: ["Android App", "7400+ Learners"],
    description:
      "A free virtual internship platform where students and junior developers get work experience by doing real tasks, and earn a certificate when they finish. It also has an Android app that works offline.",
    details: `Intern2Grow is a free virtual internship platform for students and junior developers. Learners pick one of 18 programs across development, design, data and AI, then work through tasks that mirror real work. In the professional programs, they fix bugs and add features in real codebases, such as a React e-commerce app. Each finished program comes with a certificate.

Around the internships, the platform has 30 timed skill tests with instant results, 72 coding problems that run in the browser, frontend and backend project challenges, and 36 certificate courses. Over 7,441 learners have used it.

A free Android app brings the courses and skill tests to the phone. Learners can pick up where they left off, take lessons and timed tests without a connection, and save or share the certificates and badges they earn. Only the video courses need the internet.

I built the website as a static Next.js site with React and Tailwind CSS. Code runs in Web Workers, test coverage is measured with Acorn, and progress is saved in the browser, so learners can practice without an account. The website and the app share the same courses and tests: a script writes them as static files before each website build, and the app ships with its own copy.`,
    tags: [
      "Next.js",
      "React Native",
      "MongoDB",
      "Tailwind CSS",
      "React.js",
      "Web Workers",
      "Acorn",
      "Expo",
      "Android",
      "Deno KV",
      "YouTube API",
      "Deno Runtime",
      "Deno Deploy",
      "Vercel",
      "Cloudflare",
    ],
    images: [
      "intern2grow/01-overview.webp",
      "intern2grow/02-internships.webp",
      "intern2grow/03-pro-programs.webp",
      "intern2grow/04-skill-tests.webp",
      "intern2grow/05-problem-solving.webp",
      "intern2grow/06-problem-testing.webp",
      "intern2grow/07-certificate-courses.webp",
      "intern2grow/08-challenges.webp",
      "intern2grow/09-notes-and-sounds.webp",
      "intern2grow/10-under-the-hood.webp",
      "intern2grow/11-admin-dashboard.webp",
      "intern2grow/12-content-management.webp",
      "intern2grow/13-activity-logs.webp",
      "intern2grow/14-analytics.webp",
      "intern2grow/15-mobile-overview.webp",
      "intern2grow/16-mobile-courses.webp",
      "intern2grow/17-mobile-lessons.webp",
      "intern2grow/18-mobile-skill-tests.webp",
      "intern2grow/19-mobile-certificates.webp",
      "intern2grow/20-mobile-offline.webp",
    ],
    demoUrl: "https://intern2grow.pages.dev",
    story: `On September 2022, I first conceived of the idea for Intern2Grow. Validating the idea and checking similar platforms took me months until I brought the Intern2Grow website online on March 2023.

In the first release, I used MongoDB as a database, Express.js to build the backend stuff, and EJS as a template engine, then deployed a simple black and white website on Render. That was the MVP of Intern2Grow containing only two virtual internship programs.

Multiple months later on July 2023, I have collaborated with a UI/UX Designer called Diaa Mohamed to redesign that black and white website into a more user-friendly interface.

On September 2023, I started thinking about improving the user experience of our website, which led me to start migrating the whole website from Express.js and EJS template engine into Next.js Full Stack Single Page Application deployed on Vercel in a serverless way.

The website started to encounter relatively-high traffic, that was going to reach the limits of Vercel's free plan, as we received 94,000/100,000 serverless function invocations monthly, so I quickly managed to get Intern2Grow out of Vercel, and successfully deployed it on cloudflare when we were so close to reach Vercel limits (98,000/100,000 invocations).

Then I started thinking about improving the performance of the website more and more, so I optimized the website to use SSG (Static Site Generation) technique with Next.js, and separated the backend into another project/repository, building it with Hono and Deno, and deploying it on deno deploy.

Which significantly improved the performance of both the backend API and the frontend website, and allowed to accept higher traffic. I also used Deno KV as a key-value database for caching.

Despite working with Deno and Hono, I preferred to build small services in Node.js to handle certificate generation and email sending.

I enjoyed handling redirects from domain to another and migrating from tech stack to another.`,
  },
  {
    id: "2",
    title: "ContentAt",
    highlights: ["localStorage", "2+ Tools"],
    description:
      "A free browser tool for making social media post thumbnails and carousel PDFs, with a live preview and no account needed.",
    details: `ContentAt is a free web app for making thumbnails for social media posts and YouTube videos, plus PDFs that can be posted as carousels. Users stack lines of text, each with its own size and colour. The background can be a solid colour, a two-colour gradient in 8 directions, or an uploaded photo under an adjustable colour layer. There are 7 fonts and 7 size presets for platforms such as LinkedIn, Instagram, X and YouTube, or a custom size from 100 to 1600 pixels. A live preview updates with every change.

When a design is ready, users can download it as a PNG or PDF, or copy a link that rebuilds the design for someone else. If the text colour is hard to read against the background, the app warns before exporting. Designs can be saved in the browser and reopened later, and a usage meter shows how much of the 4MB storage limit is used. A separate tool combines several images into one PDF carousel, with arrows to reorder the slides and a button to reverse their order.

I built it with Next.js 14 (App Router), React, TypeScript and Tailwind CSS. A single API route renders the final image on the server with next/og, and jsPDF builds the PDFs in the browser. Saved designs live in localStorage, with versioned migrations that upgrade older saves. Large uploads are compressed on a canvas before they are stored, so it all works without a database or an account.`,
    tags: [
      "Next.js",
      "React.js",
      "TypeScript",
      "Tailwind CSS",
      "next/og",
      "jsPDF",
      "localStorage",
      "Canvas API",
      "Vercel",
    ],
    images: [
      "contentat/01-overview.webp",
      "contentat/02-design-controls.webp",
      "contentat/03-export-share.webp",
      "contentat/04-saved.webp",
      "contentat/05-images-to-pdf.webp",
      "contentat/06-how-its-built.webp",
    ],
    demoUrl: "https://content-at.vercel.app",
    story: `As a content creator, I've always wanted an easy way to design high-quality covers and thumbnails for my social media posts and blogs. Most existing tools were either too complicated or lacked the features I needed, so I decided to build my own.

I envisioned a simple, free tool that required no design skills and could be used anytime, anywhere. While it started as a personal project, I realized it could benefit others too.

In April 2024, I began building ContentAt, a content creation tool that helps users design professional-looking covers, thumbnails, and PDF carousels for blogs, social posts, and more.

Building this tool was a rewarding experience. I tackled several interesting challenges: generating dynamic images with Next.js, building custom color pickers, ensuring accessible color contrast, generating PDFs, optimizing with debounce, implementing retry logic for API calls, using localStorage for thumbnail saving, and tracking storage space. I even added a sleek storage management modal, inspired by Google's Play Store, to help users manage their content when nearing quota limits.

My hope is that ContentAt empowers other content creators to craft high-quality visuals quickly and effortlessly.`,
  },
  {
    id: "3",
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
  },
  {
    id: "4",
    title: "Gym Tracker",
    highlights: ["PWA", "1500+ Exercises"],
    description:
      "A free gym tracker that works offline: log your workouts set by set, track your body and strength over time, and keep all your data on your own phone, with no account.",
    details: `GymTracker is a free workout tracker you install to your phone from the browser. You build your own exercises and workout days, then log each session set by set. While you train, every exercise shows your last session, your best set, your estimated one-rep max and your goal. A rest timer runs between sets, and new personal records are flagged as soon as you save them. A library of 1,500 exercises, each with an animated demonstration and step-by-step instructions, can be filtered by body part, muscle and equipment.

Around the log, the dashboard charts training volume, body composition and the progress of each lift. Body reports track weight, muscle and body fat between check-ins. You can also set goals per exercise, keep a list of best records to download as an image, and unlock 23 achievements. Two analysis tools show which muscles get the most work and compare any two periods side by side. The whole interface works in English and Arabic (right to left), in light or dark theme.

I built it as a progressive web app with React, TypeScript, Vite and Tailwind CSS, and no backend. State lives in Zustand stores saved to the browser's storage, and a backup file moves it to another device. A Workbox service worker caches the app so it works offline. The exercise library is pulled from AscendAPI by a sync script into a bundled JSON file, so the app never calls the API itself.`,
    tags: [
      "React.js",
      "TypeScript",
      "Vite",
      "Tailwind CSS",
      "Zustand",
      "Recharts",
      "PWA",
      "Workbox",
      "AscendAPI",
      "Cloudflare",
    ],
    images: [
      "gym-tracker/01-overview.webp",
      "gym-tracker/02-check-in.webp",
      "gym-tracker/03-workout-plans.webp",
      "gym-tracker/04-exercise-library.webp",
      "gym-tracker/05-progress-charts.webp",
      "gym-tracker/06-body-reports.webp",
      "gym-tracker/07-goals-and-records.webp",
      "gym-tracker/08-analysis-tools.webp",
      "gym-tracker/09-arabic-and-dark.webp",
      "gym-tracker/10-your-data.webp",
      "gym-tracker/11-how-its-built.webp",
    ],
    demoUrl: "https://my-gym-tracker.pages.dev",
    story: `Every time I stepped into the gym, I realized I had a problem. Between figuring out what exercises to do, trying to remember the exact weights I lifted last week, and keeping track of when my subscription was due, my workouts were getting bogged down in mental math. I also wanted to keep tabs on my body composition—like muscle mass and fat percentages—to make sure my efforts were actually paying off.

At first, I tried a DIY approach. I started sending WhatsApp messages to myself to log every workout, weight, and stat. But scrolling through endless chat bubbles just to figure out my routine for 'chest day' quickly became exhausting. I was spending more time analyzing my own text messages than actually lifting weights.

I knew there had to be a better way, so I decided to build one. I coded a custom web application initially designed just for me. It became my personal command center—a place to seamlessly log targeted muscles, categorize exercises, organize my gym days (like Push, Pull, Legs), and track all my body stats and reps.

Once it started making my gym life so much easier, I thought, "Why keep this to myself?" I decided to polish it up and share it with the world. I expanded it to be fully customizable, allowing anyone to add their own unique exercises and categories. I added full English and Arabic support so you can log workouts in either language, threw in a dark mode (because who doesn't love dark mode?), and packaged it as a Progressive Web App (PWA) that you can install directly on your phone or laptop.

One of the biggest hurdles at the gym? Terrible internet connection. Or even worse, running out of mobile data right in the middle of a set. That's why I engineered the app to be completely offline-first. It works perfectly without a network. 

Because privacy is a huge deal to me, your data never touches a server—everything is stored strictly on your device. You can even export it with a single click if you get a new phone. And don't worry, I won't ever see how much you're benching!

Oh, and a fun fact: a massive chunk of this project was coded with the help of AI. It's amazing how that's just becoming the new normal for developers.

If you're someone who hates losing track of their gym progress, give it a try. If it saves you time and hassle, I'd be absolutely thrilled to hear your feedback!`,
  },
  {
    id: "5",
    title: "Developer Portfolio",
    highlights: ["RAG", "8+ Modes"],
    description:
      "This portfolio website, with eight ways to explore it: a regular page, a short résumé, a slide story, a desktop with windows, a small game, a VS Code-style workspace, a terminal, and an AI assistant.",
    details: `This portfolio is a project of its own, and its code is open source. The same content can be explored in eight modes. Normal mode is a regular page with sections for experience, skills, projects, games, books and more. Recruiter mode is a short résumé for a quick overview. Story mode presents the portfolio as full-screen slides that play on their own, like social media stories. Desktop mode is a small operating system where every section is an app, with windows to move and resize. Game mode is a pixel town where every building is a section to walk into. Dev mode looks like VS Code, with every project as a folder and every section as a JSON file. Hacker mode is a terminal with commands such as "ls projects" and "cat qgame", tab completion and command history. AI mode is a chat that answers questions about me and my work.

All the content lives in typed data files that feed a single catalog. The eight modes read from it, and so do the text files written for AI assistants (llms.txt and llms-full.txt), so new content shows up everywhere without being copied. The site also has light and dark themes, a narrated version of my journey with synced captions, and structured data for search engines.

I built it with Next.js, React, TypeScript and Tailwind CSS, exported as a fully static site hosted on Cloudflare Pages. The AI mode uses retrieval-augmented generation (RAG): a separate Express server searches Pinecone for the passages related to each question, then streams an answer from a model running on Groq. This also keeps the API keys out of the browser.`,
    tags: [
      "Next.js",
      "React.js",
      "TypeScript",
      "Tailwind CSS",
      "Radix UI",
      "Static Export (SSG)",
      "RAG",
      "Express.js",
      "Pinecone",
      "Groq",
      "Cloudflare Pages",
    ],
    images: [
      "portfolio/01-overview.webp",
      "portfolio/02-recruiter-mode.webp",
      "portfolio/03-story-mode.webp",
      "portfolio/04-desktop-mode.webp",
      "portfolio/05-game-mode.webp",
      "portfolio/06-dev-mode.webp",
      "portfolio/07-hacker-mode.webp",
      "portfolio/08-ai-mode.webp",
      "portfolio/09-how-its-built.webp",
    ],
    demoUrl: productionUrl,
    githubUrl: "https://github.com/ahmed0saber/sabers-creative-verse",
    isCurrentSite: true,
  },
];

export default projects;
