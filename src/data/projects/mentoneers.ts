import type { Project } from "@/types/Project";

const mentoneers: Project = {
  id: "2",
  title: "Mentoneers",
  highlights: ["Go API", "GitHub Actions"],
  description:
    "A free mentorship platform where software engineers request a one-to-one session with me, in English or Arabic, and I manage requests, slots and emails from a private dashboard.",
  details: `Mentoneers is where software engineers can request a free, 30-minute mentorship session with me. Visitors choose a topic, pick a time shown in their own time zone, and answer a few questions, with no account needed. Several people can request the same slot, and I accept one of them. Everyone gets a private receipt page that shows where their request stands. The whole site works in English and Arabic (right to left).

Behind it is a private dashboard, also in both languages. I can open slots once or repeat them weekly, and write the session topics and the questions each one asks. Accepting a request declines the others waiting for that slot, and can email everyone the decision in the language they used. I can also write to people directly. Every email is logged before it is sent, so a failed one can be retried. When requests for a slot close, 24 hours before it starts, I get a summary of who asked for it.

I built the frontend with Next.js, React and TypeScript, styled with plain CSS and no UI library. The backend is written in Go and lives in the same project, through Next.js' experimental Go routes. All 25 endpoints sit behind one route file on purpose: Vercel's free plan allows only 12 serverless functions per project, so giving each endpoint its own function would go over the limit. Data is stored in MongoDB, where transactions and a unique index make sure a slot never has two accepted requests. Emails are written with Go templates and sent over SMTP, and a scheduled GitHub Actions workflow triggers the summaries.`,
  tags: [
    "Next.js",
    "Go",
    "MongoDB",
    "React.js",
    "TypeScript",
    "GitHub Actions",
    "SMTP",
    "i18n & RTL",
    "CSS",
    "Vercel",
  ],
  images: [
    "mentoneers/01-overview.webp",
    "mentoneers/02-session-menu.webp",
    "mentoneers/03-request-form.webp",
    "mentoneers/04-receipts.webp",
    "mentoneers/05-languages.webp",
    "mentoneers/06-dashboard-requests.webp",
    "mentoneers/07-dashboard-slots.webp",
    "mentoneers/08-dashboard-services.webp",
    "mentoneers/09-dashboard-emails.webp",
    "mentoneers/10-emails.webp",
    "mentoneers/11-slot-summaries.webp",
    "mentoneers/12-under-the-hood.webp",
  ],
  demoUrl: "https://mentoneers.vercel.app",
};

export default mentoneers;
