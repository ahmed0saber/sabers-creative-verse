import type { Project } from "@/types/Project";

const gymTracker: Project = {
  id: "2",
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
};

export default gymTracker;
