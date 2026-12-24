import { useState, type PointerEvent } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from "lucide-react";

/** Drag from the middle to walk. Only shown on touch screens. */
const TouchPad = ({ onChange }: { onChange: (x: number, y: number) => void }) => {
  const [knob, setKnob] = useState<{ x: number; y: number } | null>(null);

  const point = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const radius = box.width / 2;
    let x = (event.clientX - box.left - radius) / radius;
    let y = (event.clientY - box.top - radius) / radius;
    const length = Math.hypot(x, y);
    if (length > 1) {
      x /= length;
      y /= length;
    }
    setKnob({ x, y });
    // Full speed in any direction, except near the middle.
    if (length < 0.2) onChange(0, 0);
    else onChange(x / Math.hypot(x, y), y / Math.hypot(x, y));
  };
  const release = () => {
    setKnob(null);
    onChange(0, 0);
  };

  const arrow = "absolute h-6 w-6 text-foreground/70";
  return (
    <div
      aria-hidden="true"
      data-touch-pad
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        point(event);
      }}
      onPointerMove={(event) => knob && point(event)}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
      onContextMenu={(event) => event.preventDefault()}
      className="absolute bottom-4 left-4 hidden h-36 w-36 touch-none select-none rounded-full border border-border bg-background/70 [@media(pointer:coarse)]:block"
    >
      <ChevronUp className={`${arrow} left-1/2 top-1 -translate-x-1/2`} />
      <ChevronDown className={`${arrow} bottom-1 left-1/2 -translate-x-1/2`} />
      <ChevronLeft className={`${arrow} left-1 top-1/2 -translate-y-1/2`} />
      <ChevronRight className={`${arrow} right-1 top-1/2 -translate-y-1/2`} />
      <div
        className="absolute left-1/2 top-1/2 -ml-7 -mt-7 h-14 w-14 rounded-full bg-primary/80"
        style={{ transform: `translate(${(knob?.x ?? 0) * 2.75}rem, ${(knob?.y ?? 0) * 2.75}rem)` }}
      />
    </div>
  );
};

export default TouchPad;
