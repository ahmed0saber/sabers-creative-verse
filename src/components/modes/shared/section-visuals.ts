import {
  AtSign,
  BadgeCheck,
  BookOpen,
  Briefcase,
  FolderKanban,
  Gamepad2,
  GitPullRequest,
  GraduationCap,
  Hammer,
  Info,
  Layers,
  MessageCircleQuestion,
  Milestone,
  Newspaper,
  Youtube,
  type LucideIcon,
} from "lucide-react";
import { books } from "@/data/books";
import games from "@/data/games";
import projects from "@/data/projects";
import youtubeContent from "@/data/youtube-content";
import type { SectionKey } from "@/lib/portfolio";

// The type makes sure a section added to the catalog gets an icon here.
// The theme replaces Tailwind's blue, purple, cyan and orange with one shade
// each: bg-blue exists, numbered shades of it do not.
export const sectionIcons: Record<SectionKey, { icon: LucideIcon; /** Background of the icon. */ color: string }> = {
  "quick-facts": { icon: Info, color: "bg-sky-700" },
  journey: { icon: Milestone, color: "bg-amber-700" },
  skills: { icon: Layers, color: "bg-indigo-600" },
  experience: { icon: Briefcase, color: "bg-emerald-700" },
  education: { icon: GraduationCap, color: "bg-blue" },
  certifications: { icon: BadgeCheck, color: "bg-teal-700" },
  projects: { icon: FolderKanban, color: "bg-violet-600" },
  games: { icon: Gamepad2, color: "bg-pink-700" },
  "open-source": { icon: GitPullRequest, color: "bg-green-700" },
  "build-your-own-x": { icon: Hammer, color: "bg-stone-600" },
  books: { icon: BookOpen, color: "bg-yellow-800" },
  youtube: { icon: Youtube, color: "bg-red-600" },
  articles: { icon: Newspaper, color: "bg-lime-800" },
  faq: { icon: MessageCircleQuestion, color: "bg-fuchsia-700" },
  connect: { icon: AtSign, color: "bg-rose-700" },
};

// Catalog items are in the same order as the data they come from.
/** Images of the items in a section, as paths under /public. */
export const sectionImages: Partial<Record<SectionKey, { images: string[][]; thumbnailClassName: string }>> = {
  projects: {
    images: projects.map((project) => project.images.map((image) => `/images/projects/${image}`)),
    thumbnailClassName: "aspect-[16/10]",
  },
  games: {
    images: games.map((game) => [`/images/games/${game.image}`]),
    thumbnailClassName: "aspect-[16/10]",
  },
  youtube: {
    images: youtubeContent.videos.map((video) => [`/images/youtube/${video.thumbnail}`]),
    thumbnailClassName: "aspect-video",
  },
  books: {
    images: books.map((book) => [book.coverUrl]),
    thumbnailClassName: "aspect-[3/4] w-14 sm:w-16",
  },
};
