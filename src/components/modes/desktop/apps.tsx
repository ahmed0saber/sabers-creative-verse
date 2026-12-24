import type { ReactNode } from "react";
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
  Music,
  Newspaper,
  User,
  Youtube,
  type LucideIcon,
} from "lucide-react";
import { books } from "@/data/books";
import developerDetails from "@/data/developer-details";
import games from "@/data/games";
import { profile } from "@/data/profile";
import projects from "@/data/projects";
import youtubeContent from "@/data/youtube-content";
import { allSections, type SectionKey } from "@/lib/portfolio";
import MusicApp from "./MusicApp";
import SectionApp from "./SectionApp";

export interface DesktopApp {
  id: string;
  title: string;
  icon: LucideIcon;
  /** Background of the icon. */
  color: string;
  width: number;
  height: number;
  content: ReactNode;
}

// The type makes sure a section added to the catalog gets an icon here.
// The theme replaces Tailwind's blue, purple, cyan and orange with one shade
// each: bg-blue exists, numbered shades of it do not.
const sectionIcons: Record<SectionKey, { icon: LucideIcon; color: string }> = {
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
const sectionImages: Partial<Record<SectionKey, { images: string[][]; thumbnailClassName: string }>> = {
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

const AboutApp = () => (
  <div className="h-full overflow-y-auto p-5 sm:p-6">
    <div className="flex items-center gap-4">
      <img
        src={profile.image}
        alt={profile.name}
        width={80}
        height={80}
        draggable={false}
        className="h-20 w-20 rounded-full border border-border object-cover"
      />
      <div>
        <h1 className="text-2xl font-bold">{profile.name}</h1>
        <p className="text-muted-foreground">{profile.jobTitle}</p>
      </div>
    </div>
    <p className="mt-4 leading-relaxed">{developerDetails.description}</p>
    <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
      Every section of my portfolio is an app here. Open one from the icons.
      <span className="hidden md:inline"> You can also use the Start menu, and move, resize or minimize any window.</span>
    </p>
  </div>
);

export const ABOUT = "about";

export const apps: DesktopApp[] = [
  { id: ABOUT, title: "About me", icon: User, color: "bg-slate-600", width: 520, height: 370, content: <AboutApp /> },
  ...allSections.map((section) => {
    const media = sectionImages[section.key];
    return {
      id: section.key,
      title: section.title,
      ...sectionIcons[section.key],
      width: media ? 720 : 600,
      height: media ? 520 : 440,
      content: <SectionApp section={section} {...media} />,
    };
  }),
  { id: "music", title: "Music", icon: Music, color: "bg-purple", width: 440, height: 380, content: <MusicApp /> },
];
