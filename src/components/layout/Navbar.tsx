"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Menu, Terminal, Code, User, Briefcase, Sparkles, Sun, Moon } from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";
import { lastUpdatedMonthYear } from "@/data/profile";
import BackToNormalBar from "@/components/layout/BackToNormalBar";

const modes = [
  { path: "/", label: "Normal", icon: User },
  { path: "/recruiter", label: "Recruiter", icon: Briefcase },
  { path: "/dev", label: "Dev", icon: Code },
  { path: "/hacker", label: "Hacker", icon: Terminal },
  { path: "/ai", label: "AI", icon: Sparkles },
];

const Navbar = () => {
  const pathname = usePathname();
  // trailingSlash is on, so routes arrive as "/dev/"; normalize before matching.
  const currentPath = pathname.replace(/(.)\/$/, "$1");
  const isAlternativeMode = modes.some(
    ({ path }) => path !== "/" && path === currentPath,
  );
  const [isOpen, setIsOpen] = useState(false);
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

          <div className="hidden md:flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              {modes.map(({ path, label, icon: Icon }) => (
                <Button
                  key={path}
                  variant={currentPath === path ? "default" : "ghost"}
                  size="sm"
                  className="transition-fast"
                  asChild
                >
                  <Link href={path}>
                    <Icon className="h-4 w-4 mr-2" />
                    {label}
                  </Link>
                </Button>
              ))}
            </div>

            {/* Theme Toggle */}
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              className="transition-fast ml-2 relative overflow-hidden"
            >
              <span key={theme} className="theme-toggle-icon inline-flex">
                {/* Both icons render; CSS shows the right one before hydration */}
                <Sun className="h-4 w-4 light:hidden" />
                <Moon className="h-4 w-4 hidden light:block" />
              </span>
            </Button>
          </div>

          <div className="md:hidden flex items-center space-x-2">
            {/* Theme Toggle - Mobile */}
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

            <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" aria-label="Open menu">
                  <Menu className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                {modes.map(({ path, label, icon: Icon }) => (
                  <DropdownMenuItem key={path} asChild>
                    <Link
                      href={path}
                      className={currentPath === path ? "font-bold" : ""}
                    >
                      <Icon className="h-4 w-4 mr-2" />
                      {label} Mode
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
      {isAlternativeMode && <BackToNormalBar />}
    </nav>
  );
};

export default Navbar;
