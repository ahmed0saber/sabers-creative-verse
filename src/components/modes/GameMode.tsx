"use client";

import { useEffect, useRef, useState } from "react";
import { Check, List, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { allSections, sections, type SectionKey } from "@/lib/portfolio";
import { cn } from "@/lib/utils";
import { startGame } from "./game/engine";
import { markVisited, resetVisited, useVisited } from "./game/progress";
import TouchPad from "./game/TouchPad";
import { BUILDING_WIDTH, buildings, TILE } from "./game/world";
import SectionReader from "./shared/SectionReader";
import { sectionIcons } from "./shared/section-visuals";

/**
 * The portfolio as a small pixel town: every section of the catalog is a
 * building, and walking into one opens its content in a dialog. A plain list
 * of all the places is there for those who don't want to play.
 *
 * The map is in game/world.ts, the pictures in game/draw.ts, and the movement
 * and camera in game/engine.ts.
 */

// Physical keys, so that WASD keeps its shape on every keyboard layout.
const moveKeys: Record<string, [number, number]> = {
  ArrowUp: [0, -1],
  KeyW: [0, -1],
  ArrowDown: [0, 1],
  KeyS: [0, 1],
  ArrowLeft: [-1, 0],
  KeyA: [-1, 0],
  ArrowRight: [1, 0],
  KeyD: [1, 0],
};

const GameMode = () => {
  const visited = useVisited();
  const [near, setNear] = useState<SectionKey | null>(null);
  // For the key listeners: adding them again would lose track of the held keys.
  const nearRef = useRef<SectionKey | null>(null);
  // The view stays set while the dialog fades out.
  const [dialog, setDialog] = useState<{ open: boolean; view: "list" | SectionKey }>({ open: false, view: "list" });

  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelsRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const direction = useRef({ x: 0, y: 0 });

  const enter = (key: SectionKey) => {
    markVisited(key);
    setDialog({ open: true, view: key });
  };

  useEffect(
    () =>
      startGame({
        canvas: canvasRef.current!,
        labels: labelsRef.current!,
        direction: direction.current,
        onNear: (key) => {
          nearRef.current = key;
          setNear(key);
        },
        onEnter: enter,
      }),
    [],
  );

  useEffect(() => {
    if (dialog.open) return;
    const held = new Set<string>();
    const update = () => {
      const steps = [...held].map((code) => moveKeys[code]);
      direction.current.x = Math.sign(steps.reduce((sum, [x]) => sum + x, 0));
      direction.current.y = Math.sign(steps.reduce((sum, [, y]) => sum + y, 0));
    };
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as Element;
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (target.closest('[role="menu"], [aria-haspopup="menu"]')) return;
      if (event.code in moveKeys) {
        event.preventDefault();
        if (event.repeat) return;
        held.add(event.code);
        update();
      } else if ((event.key === "Enter" || event.key === " ") && nearRef.current && !target.closest("a, button")) {
        event.preventDefault();
        if (!event.repeat) enter(nearRef.current);
      }
    };
    const onKeyUp = (event: KeyboardEvent) => {
      if (held.delete(event.code)) update();
    };
    const stop = () => {
      held.clear();
      update();
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", stop);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", stop);
    };
  }, [dialog.open]);

  // Stand still while reading.
  useEffect(() => {
    if (dialog.open) Object.assign(direction.current, { x: 0, y: 0 });
  }, [dialog.open]);

  const total = allSections.length;
  const finished = visited.size === total;
  const DialogIcon = dialog.view === "list" ? List : sectionIcons[dialog.view].icon;

  return (
    <div className="game-page flex h-svh flex-col overflow-hidden pt-[122px]">
      <h1 className="sr-only">Game mode: a town with a building for every section of my portfolio</h1>

      <div className="flex shrink-0 items-center gap-3 border-b border-border bg-card px-3 py-2 sm:px-6">
        <p role="status" className="min-w-0 flex-1 text-sm">
          <span className="font-semibold tabular-nums">
            {visited.size} of {total}
          </span>{" "}
          {finished ? "places visited. You have seen the whole town!" : "places visited"}
          <span className="ml-3 hidden text-muted-foreground md:[@media(pointer:fine)]:inline">
            Walk with the arrow keys or WASD, and go in through a door.
          </span>
        </p>
        <div className="flex shrink-0 flex-col-reverse items-stretch gap-1 sm:flex-row sm:gap-3">
          {finished && (
            <Button variant="ghost" size="sm" onClick={resetVisited}>
              <RotateCcw aria-hidden="true" />
              Start over
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={() => setDialog({ open: true, view: "list" })}>
            <List aria-hidden="true" />
            All places
          </Button>
        </div>
      </div>

      <div ref={stageRef} tabIndex={-1} className="relative isolate min-h-0 flex-1 overflow-hidden outline-none">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="A pixel-art town seen from above. Every building in it is also in the All places list."
          className="absolute inset-0 h-full w-full"
        />

        <div
          ref={labelsRef}
          aria-hidden="true"
          className="pointer-events-none invisible absolute left-0 top-0 will-change-transform"
        >
          {allSections.map(({ key, title }) => {
            const { icon: Icon } = sectionIcons[key];
            const { x, y } = buildings[key];
            return (
              <div
                key={key}
                style={{
                  left: `calc(var(--zoom) * ${(x + BUILDING_WIDTH / 2) * TILE}px)`,
                  top: `calc(var(--zoom) * ${y * TILE}px)`,
                }}
                className={cn(
                  "absolute flex -translate-x-1/2 -translate-y-full items-center gap-1.5 whitespace-nowrap rounded-md border px-2 py-1 text-xs font-semibold shadow",
                  key === near
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-card-foreground",
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                {title}
                {visited.has(key) && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
              </div>
            );
          })}
        </div>

        <TouchPad
          onChange={(x, y) => {
            Object.assign(direction.current, { x, y });
          }}
        />

        {near && (
          <Button
            onClick={() => enter(near)}
            className="absolute bottom-6 left-1/2 -translate-x-1/2 shadow-lg [@media(pointer:coarse)]:bottom-14 [@media(pointer:coarse)]:left-auto [@media(pointer:coarse)]:right-4 [@media(pointer:coarse)]:h-12 [@media(pointer:coarse)]:translate-x-0"
          >
            Open {sections[near].title}
            <kbd className="rounded border border-primary-foreground/40 px-1.5 font-mono text-xs [@media(pointer:coarse)]:hidden">
              Enter
            </kbd>
          </Button>
        )}
      </div>

      <Dialog open={dialog.open} onOpenChange={(open) => setDialog((current) => ({ ...current, open }))}>
        <DialogContent
          ref={dialogRef}
          aria-describedby={undefined}
          // Focus the dialog itself: a held Enter would press a button in it.
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            dialogRef.current?.focus();
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            stageRef.current?.focus();
          }}
          className="flex h-[min(40rem,calc(100svh-2rem))] w-[calc(100%-1.5rem)] max-w-2xl flex-col gap-0 rounded-lg p-0 outline-none"
        >
          <DialogTitle className="flex shrink-0 items-center gap-2 border-b border-border px-4 py-3.5 pr-12">
            <DialogIcon className="h-5 w-5" aria-hidden="true" />
            {dialog.view === "list" ? "All places" : sections[dialog.view].title}
            <span
              aria-hidden="true"
              className="ml-auto hidden text-xs font-normal tracking-normal text-muted-foreground md:[@media(pointer:fine)]:inline"
            >
              <kbd className="rounded border border-border px-1.5 py-0.5 font-mono">Esc</kbd> to close
            </span>
          </DialogTitle>
          <div className="min-h-0 flex-1">
            {dialog.view === "list" ? (
              <ul className="grid h-full content-start gap-1 overflow-y-auto overscroll-contain p-3 sm:grid-cols-2">
                {allSections.map(({ key, title }) => {
                  const { icon: Icon, color } = sectionIcons[key];
                  return (
                    <li key={key}>
                      <button
                        type="button"
                        onClick={() => enter(key)}
                        className="flex w-full items-center gap-3 rounded-md p-2 text-left font-medium hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                      >
                        <span className={cn("inline-flex rounded-md p-2 text-white", color)}>
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span className="flex-1">{title}</span>
                        {visited.has(key) && <Check className="h-4 w-4" role="img" aria-label="Visited" />}
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <SectionReader key={dialog.view} section={sections[dialog.view]} />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default GameMode;
