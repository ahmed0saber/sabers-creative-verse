import { BODY, LEGS_A, LEGS_B, MOUTH_A, MOUTH_B, PIXEL_COLORS } from "@/lib/avatar-pixels";

/**
 * A 12×16 pixel-art narrator (glasses, primary-colored shirt) drawn as SVG
 * rects. It has two leg frames (walking) and two mouth frames (talking);
 * the `.journey-avatar` styles in index.css switch between them.
 */

const Pixels = ({ rows, top = 0 }: { rows: string[]; top?: number }) => (
  <>
    {rows.flatMap((row, y) =>
      [...row].map((char, x) =>
        char === "." ? null : (
          <rect
            key={`${x}-${y}`}
            x={x}
            y={top + y}
            width={1.02}
            height={1.02}
            // The shirt follows the theme.
            {...(char === "T" ? { className: "fill-primary" } : { fill: PIXEL_COLORS[char] })}
          />
        ),
      ),
    )}
  </>
);

const PixelAvatar = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 12 16"
    width={48}
    height={64}
    shapeRendering="crispEdges"
    aria-hidden="true"
    className={className}
    style={{ transition: "transform 0.2s ease" }}
  >
    <Pixels rows={BODY} />
    <g className="mouth">
      <g className="frame-a">
        <Pixels rows={MOUTH_A} top={7} />
      </g>
      <g className="frame-b">
        <Pixels rows={MOUTH_B} top={7} />
      </g>
    </g>
    <g className="legs">
      <g className="frame-a">
        <Pixels rows={LEGS_A} top={13} />
      </g>
      <g className="frame-b">
        <Pixels rows={LEGS_B} top={13} />
      </g>
    </g>
  </svg>
);

export default PixelAvatar;
