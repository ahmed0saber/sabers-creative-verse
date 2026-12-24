"use client";

import { useReducer, useRef, useSyncExternalStore } from "react";
import { Home, LayoutGrid, type LucideIcon } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { ABOUT, apps, type DesktopApp } from "./desktop/apps";
import Window from "./desktop/Window";
import { frontWindow, windowsReducer, type WindowState } from "./desktop/windows";

/**
 * The portfolio as a small operating system: every section of the catalog is
 * an app that opens in a window. On phones it is a home screen instead, and
 * apps fill the screen.
 *
 * The apps are in desktop/apps.tsx, the windows' state in desktop/windows.ts.
 */

const appById = (id: string) => apps.find((app) => app.id === id)!;

const initialWindows: WindowState[] = [ABOUT].map((id) => {
  const { width, height } = appById(id);
  return { app: id, width, height, x: 540, y: 40, z: 1, minimized: false, maximized: false, welcome: true };
});

/** Moves focus to the first of these elements that can take it. */
const focusFirst = (...ids: string[]) => {
  // After React has shown or hidden what the action changed.
  requestAnimationFrame(() => {
    for (const id of ids) {
      const element = document.getElementById(id);
      element?.focus({ preventScroll: true });
      if (element && document.activeElement === element) return;
    }
  });
};

const subscribeClock = (onChange: () => void) => {
  const timer = setInterval(onChange, 1000);
  return () => clearInterval(timer);
};
const readClock = () => new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

const Clock = () => {
  const time = useSyncExternalStore(subscribeClock, readClock, () => "");
  return <span className="shrink-0 px-2 text-sm tabular-nums">{time}</span>;
};

const AppIcon = ({ icon: Icon, color, small }: { icon: LucideIcon; color: string; small?: boolean }) => (
  <span
    aria-hidden="true"
    className={cn(
      "inline-flex shrink-0 items-center justify-center text-white",
      small ? "h-6 w-6 rounded" : "h-14 w-14 rounded-xl shadow-md md:h-12 md:w-12",
      color,
    )}
  >
    <Icon className={small ? "h-3.5 w-3.5" : "h-7 w-7 md:h-6 md:w-6"} />
  </span>
);

const launcherClass =
  "flex w-full flex-col items-center gap-1.5 rounded-lg p-2 text-center hover:bg-foreground/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
const launcherLabel = "line-clamp-2 text-xs font-medium leading-tight";

const barButton =
  "inline-flex h-10 shrink-0 items-center gap-2 rounded-md px-3 text-sm font-medium hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

const DesktopMode = () => {
  const [windows, dispatch] = useReducer(windowsReducer, initialWindows);
  const front = frontWindow(windows);

  const open = ({ id, width, height }: DesktopApp) => {
    dispatch({ type: "open", app: id, width, height });
    focusFirst(`window-${id}`);
  };
  const close = (id: string) => {
    dispatch({ type: "close", app: id });
    focusFirst(`icon-${id}`);
  };
  const minimize = (id: string) => {
    dispatch({ type: "minimize", app: id });
    focusFirst(`task-${id}`);
  };

  // The Start menu gives focus back to its button when it closes; the app
  // picked in it should get it instead.
  const pickedInMenu = useRef<DesktopApp | null>(null);

  return (
    <div className="desktop-page flex h-svh flex-col overflow-hidden pt-[122px]">
      <p id="window-keys" className="sr-only">
        Arrow keys move the window, Shift and arrow keys resize it, Enter maximizes it.
      </p>

      <div className="desktop-wallpaper relative isolate min-h-0 flex-1 overflow-hidden">
        <ul
          aria-label="Apps"
          className="grid h-full grid-cols-4 content-start gap-x-1 gap-y-2 overflow-y-auto p-3 md:w-fit md:grid-flow-col md:grid-cols-none md:grid-rows-[repeat(auto-fill,5.75rem)] md:max-w-full md:gap-0 md:overflow-x-auto md:overflow-y-hidden md:[grid-auto-columns:6rem]"
        >
          {apps.map((app) => (
            <li key={app.id}>
              <button type="button" id={`icon-${app.id}`} onClick={() => open(app)} className={launcherClass}>
                <AppIcon icon={app.icon} color={app.color} />
                <span className={launcherLabel}>{app.title}</span>
              </button>
            </li>
          ))}
        </ul>

        {windows.map((state) => {
          const { id, title, icon, color, content } = appById(state.app);
          return (
            <Window
              key={id}
              state={state}
              title={title}
              icon={<AppIcon icon={icon} color={color} small />}
              active={id === front?.app}
              onFocus={() => dispatch({ type: "focus", app: id })}
              onClose={() => close(id)}
              onMinimize={() => minimize(id)}
              onToggleMaximize={() => dispatch({ type: "toggle-maximize", app: id })}
              onPlace={(rect) => dispatch({ type: "place", app: id, rect })}
            >
              {content}
            </Window>
          );
        })}
      </div>

      <div
        role="toolbar"
        aria-label="Taskbar"
        className="flex h-14 shrink-0 items-center gap-1 border-t border-border bg-card px-2 md:h-12"
      >
        <button
          type="button"
          onClick={() => dispatch({ type: "minimize-all" })}
          aria-label="Home screen"
          className={cn(barButton, "md:hidden")}
        >
          <Home className="h-5 w-5" aria-hidden="true" />
        </button>

        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <button type="button" className={cn(barButton, "max-md:hidden data-[state=open]:bg-accent")}>
              <LayoutGrid className="h-4 w-4" aria-hidden="true" />
              Start
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            side="top"
            align="start"
            sideOffset={8}
            className="max-h-[calc(100svh-12rem)] w-[26rem] columns-2 gap-1 overflow-y-auto p-2"
            onCloseAutoFocus={(event) => {
              if (!pickedInMenu.current) return;
              event.preventDefault();
              open(pickedInMenu.current);
              pickedInMenu.current = null;
            }}
          >
            {apps.map((app) => (
              <DropdownMenuItem
                key={app.id}
                onSelect={() => {
                  pickedInMenu.current = app;
                }}
                className="cursor-pointer break-inside-avoid gap-3 py-2"
              >
                <AppIcon icon={app.icon} color={app.color} small />
                {app.title}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto [scrollbar-width:none]">
          {windows.map(({ app: id, welcome }) => {
            const app = appById(id);
            const active = id === front?.app;
            return (
              <button
                key={id}
                type="button"
                id={`task-${id}`}
                title={app.title}
                aria-label={app.title}
                aria-pressed={active}
                onClick={() => (active ? minimize(id) : open(app))}
                className={cn(
                  barButton,
                  "border-b-2 px-2 overflow-hidden md:min-w-10 md:max-w-40 md:shrink",
                  active ? "border-primary bg-accent" : "border-transparent",
                  welcome && "max-md:hidden",
                )}
              >
                <AppIcon icon={app.icon} color={app.color} small />
                <span className="truncate max-md:hidden">{app.title}</span>
              </button>
            );
          })}
        </div>

        <Clock />
      </div>
    </div>
  );
};

export default DesktopMode;
