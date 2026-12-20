"use client";

import { useEffect, useRef, useState, ReactNode } from 'react';
import {
  User,
  Wrench,
  Briefcase,
  GraduationCap,
  Youtube,
  FileText,
  MessageCircle,
  Github,
  AppWindow,
  Hammer,
  Rocket,
  Award,
  BookOpen,
  HelpCircle,
  Gamepad2
} from 'lucide-react';
import { useDragScroll } from '@/hooks/use-drag-scroll';
import { cn } from '@/lib/utils';

// Sections stop below the fixed navbar (`scroll-padding-top` on <html>).
const scrollPadding = () =>
  parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
// How far below that line a section's top may sit and still count as
// reached: a smooth scroll can stop a few pixels short.
const ARRIVAL_TOLERANCE = 24;

interface NavItem {
  id: string;
  icon: ReactNode;
  label: string;
}

const FloatingNavigation = () => {
  const [activeSection, setActiveSection] = useState('hero');
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const containerRef = useRef<HTMLDivElement>(null);
  // Below `sm` the bar is narrower than its tabs, so it slides: touch scrolls
  // natively and the mouse drags it freely (with momentum, no snapping).
  const [isMobile, setIsMobile] = useState(false);
  const drag = useDragScroll(containerRef, isMobile);

  useEffect(() => {
    const query = window.matchMedia('(max-width: 639px)');
    const update = () => setIsMobile(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  const navItems: NavItem[] = [
    { id: 'hero', icon: <User className="h-5 w-5" />, label: 'About' },
    { id: 'journey', icon: <Rocket className="h-5 w-5" />, label: 'Journey' },
    { id: 'skills', icon: <Wrench className="h-5 w-5" />, label: 'Skills' },
    { id: 'experience', icon: <Briefcase className="h-5 w-5" />, label: 'Experience' },
    { id: 'education', icon: <GraduationCap className="h-5 w-5" />, label: 'Education' },
    { id: 'certifications', icon: <Award className="h-5 w-5" />, label: 'Certifications' },
    { id: 'projects', icon: <AppWindow className="h-5 w-5" />, label: 'Projects' },
    { id: 'games', icon: <Gamepad2 className="h-5 w-5" />, label: 'Games' },
    { id: 'opensource', icon: <Github className="h-5 w-5" />, label: 'Open Source' },
    { id: 'buildyourownx', icon: <Hammer className="h-5 w-5" />, label: 'Build Your Own X' },
    { id: 'books', icon: <BookOpen className="h-5 w-5" />, label: 'Books' },
    { id: 'youtube', icon: <Youtube className="h-5 w-5" />, label: 'YouTube' },
    { id: 'articles', icon: <FileText className="h-5 w-5" />, label: 'Articles' },
    { id: 'faq', icon: <HelpCircle className="h-5 w-5" />, label: 'FAQ' },
    { id: 'connect', icon: <MessageCircle className="h-5 w-5" />, label: 'Connect' },
  ];

  // Set while the page is scrolling to a clicked tab's section. Chromium
  // cancels a running smooth scroll when another element starts one, so the
  // bar must not smooth-scroll (recenter) until the page has arrived; and the
  // sections passed on the way shouldn't flash as active.
  const navigatingRef = useRef<string | null>(null);
  const settleTimerRef = useRef(0);
  // Whether the page has moved since the click (the first scroll event of a
  // smooth scroll can take a few frames to arrive).
  const navScrolledRef = useRef(false);
  const navStartedAtRef = useRef(0);

  const centerTab = (sectionId: string) => {
    if (!window.matchMedia('(max-width: 639px)').matches) return;
    const activeEl = itemRefs.current[sectionId];
    const container = containerRef.current;
    // Don't yank the bar away mid-drag; it recenters on the next change.
    if (!activeEl || !container || drag.draggingRef.current) return;
    drag.stop();
    container.scrollTo({
      left: activeEl.offsetLeft - container.offsetWidth / 2 + activeEl.offsetWidth / 2,
      behavior: 'smooth'
    });
  };

  // The active section is the last one whose top has reached the line
  // where tab clicks land it (the scroll padding), give or take a little.
  // Measured from the same padding, so a section a tab has just scrolled to
  // always counts, whatever the navbar's height or the root font size.
  const updateActiveFromScroll = () => {
    const line = scrollPadding() + ARRIVAL_TOLERANCE;
    for (let i = navItems.length - 1; i >= 0; i--) {
      const section = document.getElementById(navItems[i].id);
      if (section && section.getBoundingClientRect().top <= line) {
        setActiveSection(navItems[i].id);
        return navItems[i].id;
      }
    }
    return null;
  };

  // The page has stopped scrolling after a tab click: hand control back to
  // scroll tracking and slide the bar to the tab.
  const finishNavigation = () => {
    const target = navigatingRef.current;
    if (!target) return;
    window.clearTimeout(settleTimerRef.current);
    // The smooth scroll hasn't started yet (slow device) but there's still
    // ground to cover: keep waiting, up to a few seconds.
    const root = document.documentElement;
    const padding = scrollPadding();
    const top = document.getElementById(target)?.getBoundingClientRect().top ?? padding;
    const atBottom = window.innerHeight + window.scrollY >= root.scrollHeight - 2;
    if (!navScrolledRef.current && Math.abs(top - padding) > 2 && !atBottom &&
        performance.now() - navStartedAtRef.current < 3000) {
      armSettleTimer();
      return;
    }
    navigatingRef.current = null;
    // Arrived at the clicked section (or as close as the page's end allows):
    // it stays active. Otherwise the scroll was interrupted, so go by where
    // the page actually stopped.
    const arrived =
      Math.abs(top - padding) <= ARRIVAL_TOLERANCE || (atBottom && top < window.innerHeight);
    if (arrived) {
      setActiveSection(target);
      centerTab(target);
    } else {
      centerTab(updateActiveFromScroll() ?? target);
    }
  };

  // Quiet period after the last scroll event that counts as "arrived" (a
  // fallback for browsers without `scrollend`); before the page has moved at
  // all, wait longer, which also covers a click that needs no scrolling.
  const armSettleTimer = () => {
    window.clearTimeout(settleTimerRef.current);
    settleTimerRef.current = window.setTimeout(
      finishNavigation,
      navScrolledRef.current ? 200 : 1000
    );
  };

  useEffect(() => {
    const handleScroll = () => {
      if (navigatingRef.current) {
        navScrolledRef.current = true;
        armSettleTimer();
        return;
      }
      updateActiveFromScroll();
    };

    const handleScrollEnd = () => {
      if (navigatingRef.current && navScrolledRef.current) finishNavigation();
    };

    // The page may open already scrolled (a reload restores the position, or
    // a #hash link): start on the section in view, not on About. Next frame,
    // once the restored position has been applied.
    const initialFrame = requestAnimationFrame(() => {
      if (!navigatingRef.current) updateActiveFromScroll();
    });
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('scrollend', handleScrollEnd);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('scrollend', handleScrollEnd);
      window.clearTimeout(settleTimerRef.current);
      cancelAnimationFrame(initialFrame);
    };
  }, []);

  useEffect(() => {
    if (navigatingRef.current) return;
    centerTab(activeSection);
  }, [activeSection]);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (!element) return;
    navigatingRef.current = sectionId;
    navScrolledRef.current = false;
    navStartedAtRef.current = performance.now();
    setActiveSection(sectionId);
    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    armSettleTimer();
  };

  return (
    <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50 w-68 sm:w-auto">
      <div
        ref={containerRef}
        {...drag.handlers}
        className={cn(
          'flex items-center space-x-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden bg-card/90 backdrop-blur-md border border-border rounded-full px-3 py-2 card-elevated overflow-x-auto overscroll-x-contain sm:overflow-x-visible transition-smooth',
          // Draggable: the whole bar, tabs included, shows the grab cursor.
          isMobile && '[@media(pointer:fine)]:cursor-grab [&>button]:cursor-[inherit]',
          drag.dragging && 'cursor-grabbing select-none [&_*]:pointer-events-none'
        )}
      >
        {navItems.map((item) => (
          <button
            key={item.id}
            ref={(el) => { itemRefs.current[item.id] = el; }}
            onClick={() => scrollToSection(item.id)}
            className={`p-2 rounded-full transition-smooth group relative ${activeSection === item.id
              ? 'bg-primary text-primary-foreground neon-glow active-nav-tab'
              : 'hover:bg-muted text-muted-foreground hover:text-foreground'
              }`}
            title={item.label}
          >
            {item.icon}
            {/* Tooltip */}
            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 text-foreground bg-card border border-border rounded text-xs opacity-0 group-hover:opacity-100 transition-smooth pointer-events-none whitespace-nowrap">
              {item.label}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default FloatingNavigation;