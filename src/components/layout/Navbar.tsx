"use client";

import { Button } from "@/components/ui/button";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AppWindow, BookOpen, Briefcase, ChevronDown, Code, Gamepad2, Menu, Moon, Sparkles, Sun, Terminal, User } from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";
import { lastUpdatedMonthYear } from "@/data/profile";
import BackToNormalBar from "@/components/layout/BackToNormalBar";

const modes = [
  { path: "/", label: "Normal", description: "The full portfolio on one page", icon: User },
  { path: "/recruiter", label: "Recruiter", description: "A short résumé", icon: Briefcase },
  { path: "/story", label: "Story", description: "My portfolio in short slides", icon: BookOpen },
  { path: "/desktop", label: "Desktop", description: "An operating system with apps", icon: AppWindow },
  { path: "/game", label: "Game", description: "A pixel town to walk around", icon: Gamepad2 },
  { path: "/dev", label: "Dev", description: "A code editor workspace", icon: Code },
  { path: "/hacker", label: "Hacker", description: "A terminal with commands", icon: Terminal },
  { path: "/ai", label: "AI", description: "A chat that answers questions about me", icon: Sparkles },
];

const Navbar = () => {
  const pathname = usePathname();
  // trailingSlash is on, so routes arrive as "/dev/"; normalize before matching.
  const currentPath = pathname.replace(/(.)\/$/, "$1");
  const currentMode = modes.find(({ path }) => path === currentPath);
  const CurrentIcon = currentMode?.icon ?? Menu;
  const { theme, toggleTheme } = useTheme();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <Link href="/" className="text-xl font-bold text-foreground">
              Ahmed Saber
            </Link>
          </div>

          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              className="transition-fast relative overflow-hidden"
            >
              <span key={theme} className="theme-toggle-icon inline-flex">
                {/* Both icons render; CSS shows the right one before hydration */}
                <Sun className="h-4 w-4 light:hidden" />
                <Moon className="h-4 w-4 hidden light:block" />
              </span>
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="group transition-fast">
                  <CurrentIcon aria-hidden="true" />
                  {currentMode ? (
                    <span>
                      {currentMode.label}
                      <span className="sr-only sm:not-sr-only"> mode</span>
                    </span>
                  ) : (
                    "Modes"
                  )}
                  <ChevronDown
                    className="text-muted-foreground transition-transform duration-200 group-data-[state=open]:rotate-180"
                    aria-hidden="true"
                  />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-72">
                {modes.map(({ path, label, description, icon: Icon }) => (
                  <DropdownMenuItem key={path} asChild>
                    <Link
                      href={path}
                      aria-current={path === currentMode?.path ? "page" : undefined}
                      className="cursor-pointer gap-3 py-2 aria-[current=page]:bg-accent"
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>
                        <span className="block font-medium">{label}</span>
                        <span className="block text-xs text-muted-foreground">{description}</span>
                      </span>
                    </Link>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
      <div className="h-[26px] bg-primary/5 border-t border-border text-center text-xs py-1 font-mono text-muted-foreground flex items-center justify-center">
        <span className="inline-block w-2 h-2 rounded-full bg-green-500 mr-2 animate-pulse"></span>
        Last updated: {lastUpdatedMonthYear}
      </div>
      {currentMode && currentMode.path !== "/" && <BackToNormalBar />}
    </nav>
  );
};

export default Navbar;
