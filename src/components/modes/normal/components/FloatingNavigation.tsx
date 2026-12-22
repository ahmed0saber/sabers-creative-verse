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
    { id: 'experience', icon: <Briefcase className="h-5 w-5" />, label: 'Experience' },
    { id: 'education', icon: <GraduationCap className="h-5 w-5" />, label: 'Education' },
    { id: 'skills', icon: <Wrench className="h-5 w-5" />, label: 'Skills' },
    { id: 'certifications', icon: <Award className="h-5 w-5" />, label: 'Certifications' },
    { id: 'projects', icon: <AppWindow className="h-5 w-5" />, label: 'Projects' },
    { id: 'opensource', icon: <Github className="h-5 w-5" />, label: 'Open Source' },
    { id: 'buildyourownx', icon: <Hammer className="h-5 w-5" />, label: 'Build Your Own X' },
    { id: 'books', icon: <BookOpen className="h-5 w-5" />, label: 'Books' },
    { id: 'games', icon: <Gamepad2 className="h-5 w-5" />, label: 'Games' },
    { id: 'journey', icon: <Rocket className="h-5 w-5" />, label: 'Journey' },
    { id: 'youtube', icon: <Youtube className="h-5 w-5" />, label: 'YouTube' },
    { id: 'articles', icon: <FileText className="h-5 w-5" />, label: 'Articles' },
    { id: 'faq', icon: <HelpCircle className="h-5 w-5" />, label: 'FAQ' },
    { id: 'connect', icon: <MessageCircle className="h-5 w-5" />, label: 'Connect' },
  ];

  // Set while the page is scrolling to a clicked tab's section, so the
  // sections passed on the way don't flash as active and the bar waits to
  // recenter until the page has arrived.
  const navigatingRef = useRef<string | null>(null);
  const scrollFrameRef = useRef(0);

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

  // The user scrolled during a tab's scroll (wheel, touch, keys, scrollbar):
  // let go and go by where the page is.
  const cancelNavigation = () => {
    if (!navigatingRef.current) return;
    cancelAnimationFrame(scrollFrameRef.current);
    navigatingRef.current = null;
    const current = updateActiveFromScroll();
    if (current) centerTab(current);
  };

  useEffect(() => {
    const handleScroll = () => {
      if (!navigatingRef.current) updateActiveFromScroll();
    };
    const handleKey = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key)) {
        cancelNavigation();
      }
    };
    // A press on the page itself (not inside it) is a grab of the scrollbar.
    const handlePointerDown = (e: PointerEvent) => {
      if (e.target === document.documentElement) cancelNavigation();
    };

    // The page may open already scrolled (a reload restores the position, or
    // a #hash link): start on the section in view, not on About. Next frame,
    // once the restored position has been applied.
    const initialFrame = requestAnimationFrame(() => {
      if (!navigatingRef.current) updateActiveFromScroll();
    });
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('wheel', cancelNavigation, { passive: true });
    window.addEventListener('touchstart', cancelNavigation, { passive: true });
    window.addEventListener('keydown', handleKey);
    window.addEventListener('pointerdown', handlePointerDown);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('wheel', cancelNavigation);
      window.removeEventListener('touchstart', cancelNavigation);
      window.removeEventListener('keydown', handleKey);
      window.removeEventListener('pointerdown', handlePointerDown);
      cancelAnimationFrame(scrollFrameRef.current);
      cancelAnimationFrame(initialFrame);
    };
  }, []);

  useEffect(() => {
    if (navigatingRef.current) return;
    centerTab(activeSection);
  }, [activeSection]);

  // Scrolls the page itself rather than with the browser's smooth scroll:
  // that one fixes its destination when it starts (so a page that grows on
  // the way makes it stop short) and some browsers drop it part-way when
  // anything else scrolls. Here the section is re-measured every frame, and
  // only the user can interrupt.
  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (!element) return;
    cancelAnimationFrame(scrollFrameRef.current);
    navigatingRef.current = sectionId;
    setActiveSection(sectionId);

    const destination = () => {
      const root = document.documentElement;
      const top = element.getBoundingClientRect().top + window.scrollY - scrollPadding();
      return Math.max(0, Math.min(top, root.scrollHeight - window.innerHeight));
    };
    const arrive = () => {
      navigatingRef.current = null;
      centerTab(sectionId);
    };

    const startY = window.scrollY;
    const distance = Math.abs(destination() - startY);
    if (distance < 1 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      window.scrollTo({ top: destination(), behavior: 'instant' });
      arrive();
      return;
    }
    // Longer jumps take a little longer, but never drag on.
    const duration = Math.min(1100, 450 + distance * 0.06);
    let startedAt: number | null = null;
    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const step = (now: number) => {
      startedAt ??= now;
      const progress = Math.min((now - startedAt) / duration, 1);
      const y = startY + (destination() - startY) * ease(progress);
      window.scrollTo({ top: y, behavior: 'instant' });
      if (progress < 1) scrollFrameRef.current = requestAnimationFrame(step);
      else arrive();
    };
    scrollFrameRef.current = requestAnimationFrame(step);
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