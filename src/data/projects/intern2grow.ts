import type { Project } from "@/types/Project";

const intern2grow: Project = {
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
};

export default intern2grow;
