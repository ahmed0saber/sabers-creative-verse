import { AppWindow, BookOpen, Briefcase, Code, Gamepad2, Sparkles, Terminal, User } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface Mode {
  /** Also names its previews: public/images/modes/<id>-light.webp and <id>-dark.webp. */
  id: string;
  path: string;
  label: string;
  description: string;
  icon: LucideIcon;
}

/** Every way to explore the portfolio, for the navbar menu and Normal mode's section. */
const modes: Mode[] = [
  { id: "normal", path: "/", label: "Normal", description: "The full portfolio on one page", icon: User },
  { id: "recruiter", path: "/recruiter", label: "Recruiter", description: "A short résumé", icon: Briefcase },
  { id: "story", path: "/story", label: "Story", description: "My portfolio in short slides", icon: BookOpen },
  { id: "desktop", path: "/desktop", label: "Desktop", description: "An operating system with apps", icon: AppWindow },
  { id: "game", path: "/game", label: "Game", description: "A pixel town to walk around", icon: Gamepad2 },
  { id: "dev", path: "/dev", label: "Dev", description: "A code editor workspace", icon: Code },
  { id: "hacker", path: "/hacker", label: "Hacker", description: "A terminal with commands", icon: Terminal },
  { id: "ai", path: "/ai", label: "AI", description: "A chat that answers questions about me", icon: Sparkles },
];

export default modes;
