import type { Project } from "@/types/Project";

const contentat: Project = {
  id: "4",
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
};

export default contentat;
