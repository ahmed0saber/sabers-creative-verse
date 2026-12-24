import { useRef, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { Copy, Minus, Square, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { MIN_HEIGHT, MIN_WIDTH, type Rect, type WindowState } from "./windows";

// Edges and corners to resize from: n, e, s, w and their combinations.
const handles: Record<string, string> = {
  n: "inset-x-2 -top-1 h-2 cursor-ns-resize",
  s: "inset-x-2 -bottom-1 h-2 cursor-ns-resize",
  e: "inset-y-2 -right-1 w-2 cursor-ew-resize",
  w: "inset-y-2 -left-1 w-2 cursor-ew-resize",
  ne: "-right-1 -top-1 h-4 w-4 cursor-nesw-resize",
  nw: "-left-1 -top-1 h-4 w-4 cursor-nwse-resize",
  se: "-bottom-1 -right-1 h-4 w-4 cursor-nwse-resize",
  sw: "-bottom-1 -left-1 h-4 w-4 cursor-nesw-resize",
};

const KEY_STEP = 24;

const controlButton =
  "inline-flex h-10 w-10 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring md:h-7 md:w-7";

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));

interface WindowProps {
  state: WindowState;
  title: string;
  icon: ReactNode;
  active: boolean;
  onFocus: () => void;
  onClose: () => void;
  onMinimize: () => void;
  onToggleMaximize: () => void;
  onPlace: (rect: Rect) => void;
  children: ReactNode;
}

/** A window that can be moved and resized. On phones it fills the screen. */
const Window = ({
  state,
  title,
  icon,
  active,
  onFocus,
  onClose,
  onMinimize,
  onToggleMaximize,
  onPlace,
  children,
}: WindowProps) => {
  const { app, x, y, width, height, z, minimized, maximized, welcome } = state;
  const windowRef = useRef<HTMLElement>(null);
  const drag = useRef<{ edges: string; pointerX: number; pointerY: number; rect: Rect } | null>(null);

  // Where the window is on screen. The CSS below keeps it inside the desktop,
  // so this can differ from the state after the browser was resized.
  const currentRect = (): Rect => {
    const element = windowRef.current!;
    return {
      x: element.offsetLeft,
      y: element.offsetTop,
      width: element.offsetWidth,
      height: element.offsetHeight,
    };
  };

  /** Moves the window, or the given edges of it, and keeps it on the desktop. */
  const change = (from: Rect, edges: string, dx: number, dy: number) => {
    const desktop = windowRef.current!.offsetParent as HTMLElement;
    const right = from.x + from.width;
    const bottom = from.y + from.height;
    const rect = { ...from };
    if (edges === "") {
      rect.x = clamp(from.x + dx, 0, desktop.clientWidth - from.width);
      rect.y = clamp(from.y + dy, 0, desktop.clientHeight - from.height);
    }
    if (edges.includes("e")) rect.width = clamp(from.width + dx, MIN_WIDTH, desktop.clientWidth - from.x);
    if (edges.includes("s")) rect.height = clamp(from.height + dy, MIN_HEIGHT, desktop.clientHeight - from.y);
    if (edges.includes("w")) {
      rect.x = clamp(from.x + dx, 0, right - MIN_WIDTH);
      rect.width = right - rect.x;
    }
    if (edges.includes("n")) {
      rect.y = clamp(from.y + dy, 0, bottom - MIN_HEIGHT);
      rect.height = bottom - rect.y;
    }
    onPlace(rect);
  };

  // Shared by the title bar and the resize handles, which carry the edges
  // they move in data-edges.
  const startDrag = (event: PointerEvent<HTMLElement>) => {
    if (event.button !== 0 || maximized) return;
    if ((event.target as Element).closest("[data-window-control]")) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      edges: event.currentTarget.dataset.edges ?? "",
      pointerX: event.clientX,
      pointerY: event.clientY,
      rect: currentRect(),
    };
  };
  const continueDrag = (event: PointerEvent<HTMLElement>) => {
    const start = drag.current;
    if (!start) return;
    change(start.rect, start.edges, event.clientX - start.pointerX, event.clientY - start.pointerY);
  };
  const endDrag = () => {
    drag.current = null;
  };
  const dragProps = {
    onPointerDown: startDrag,
    onPointerMove: continueDrag,
    onPointerUp: endDrag,
    onPointerCancel: endDrag,
  };

  // Everything the pointer can do, for the keyboard.
  const onTitleKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onToggleMaximize();
      return;
    }
    const steps: Record<string, [number, number]> = {
      ArrowLeft: [-KEY_STEP, 0],
      ArrowRight: [KEY_STEP, 0],
      ArrowUp: [0, -KEY_STEP],
      ArrowDown: [0, KEY_STEP],
    };
    const step = steps[event.key];
    if (!step || maximized) return;
    event.preventDefault();
    change(currentRect(), event.shiftKey ? "se" : "", ...step);
  };

  const style: CSSProperties = maximized
    ? { left: 0, top: 0, width: "100%", height: "100%", zIndex: z }
    : {
        // Never larger than the desktop, and never past its edges.
        width: `min(${width}px, 100%)`,
        height: `min(${height}px, 100%)`,
        left: `clamp(0px, ${x}px, calc(100% - ${width}px))`,
        top: `clamp(0px, ${y}px, calc(100% - ${height}px))`,
        zIndex: z,
      };

  return (
    <section
      ref={windowRef}
      id={`window-${app}`}
      aria-label={title}
      tabIndex={-1}
      style={style}
      onFocusCapture={onFocus}
      onPointerDownCapture={onFocus}
      className={cn(
        "absolute flex-col border bg-card text-card-foreground shadow-2xl outline-none",
        "max-md:!left-0 max-md:!top-0 max-md:!h-full max-md:!w-full max-md:border-0",
        minimized ? "hidden" : "flex",
        welcome && "max-md:hidden",
        !maximized && "md:rounded-lg",
        active ? "border-primary/40" : "border-border max-md:invisible",
      )}
    >
      <header
        {...dragProps}
        onDoubleClick={(event) => {
          if (!(event.target as Element).closest("[data-window-control]")) onToggleMaximize();
        }}
        className={cn(
          "flex h-12 shrink-0 select-none items-center gap-1 border-b border-border pl-3 pr-1.5 md:h-10 md:touch-none",
          !maximized && "md:cursor-move md:rounded-t-lg",
          active ? "bg-secondary" : "bg-muted text-muted-foreground",
        )}
      >
        {icon}
        <h2 className="min-w-0 flex-1">
          <span
            role="button"
            tabIndex={0}
            aria-describedby="window-keys"
            onKeyDown={onTitleKeyDown}
            className="block truncate rounded px-1.5 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring max-md:pointer-events-none"
          >
            {title}
          </span>
        </h2>
        <div data-window-control className="flex items-center">
          <button type="button" onClick={onMinimize} aria-label={`Minimize ${title}`} className={controlButton}>
            <Minus className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onToggleMaximize}
            aria-label={`${maximized ? "Restore" : "Maximize"} ${title}`}
            className={cn(controlButton, "max-md:hidden")}
          >
            {maximized ? (
              <Copy className="h-3.5 w-3.5 -scale-x-100" aria-hidden="true" />
            ) : (
              <Square className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${title}`}
            className={cn(controlButton, "hover:bg-red-600 hover:text-white")}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-hidden rounded-b-lg">{children}</div>

      {!maximized &&
        Object.entries(handles).map(([edges, className]) => (
          <div
            key={edges}
            aria-hidden="true"
            data-edges={edges}
            {...dragProps}
            className={cn("absolute hidden touch-none md:block", className)}
          />
        ))}
    </section>
  );
};

export default Window;
