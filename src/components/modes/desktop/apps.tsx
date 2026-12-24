import type { ReactNode } from "react";
import { Music, User, type LucideIcon } from "lucide-react";
import developerDetails from "@/data/developer-details";
import { profile } from "@/data/profile";
import SectionReader from "@/components/modes/shared/SectionReader";
import { sectionIcons, sectionImages } from "@/components/modes/shared/section-visuals";
import { allSections } from "@/lib/portfolio";
import MusicApp from "./MusicApp";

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
    const hasImages = section.key in sectionImages;
    return {
      id: section.key,
      title: section.title,
      ...sectionIcons[section.key],
      width: hasImages ? 720 : 600,
      height: hasImages ? 520 : 440,
      content: <SectionReader section={section} />,
    };
  }),
  { id: "music", title: "Music", icon: Music, color: "bg-purple", width: 440, height: 380, content: <MusicApp /> },
];
