/**
 * A 12×16 pixel-art narrator (glasses, primary-colored shirt) drawn as SVG
 * rects. It has two leg frames (walking) and two mouth frames (talking);
 * the `.journey-avatar` styles in index.css switch between them.
 */

// One character per pixel; "." is transparent.
const BODY = [
  "....HHHH....",
  "...HHHHHH...",
  "..HHHHHHHH..",
  "..HSSSSSSH..",
  "..GGGSSGGG..",
  "..GEGSSGEG..",
  "..SSSSSSSS..",
  "..SSSSSSSS..",
  "...SSSSSS...",
  "..TTTTTTTT..",
  ".TTTTTTTTTT.",
  ".STTTTTTTTS.",
  "..TTTTTTTT..",
];

// Rows 13–15: standing, then mid-stride.
const LEGS_A = ["..PPP..PPP..", "..PPP..PPP..", "..BBB..BBB.."];
const LEGS_B = ["...PPPPPP...", "..PP....PP..", ".BBB....BBB."];

// Mouth: closed (one row), then open (two rows).
const MOUTH_A = ["....MM......"];
const MOUTH_B = ["....MM......", "....MM......"];

const fills: Record<string, { fill?: string; className?: string }> = {
  H: { fill: "#4a3427" },
  S: { fill: "#e3b08c" },
  G: { fill: "#1d1d22" },
  E: { fill: "#dbe8f5" },
  M: { fill: "#8a3b2e" },
  T: { className: "fill-primary" },
  P: { fill: "#3a4660" },
  B: { fill: "#22262e" },
};

const Pixels = ({ rows, top = 0 }: { rows: string[]; top?: number }) => (
  <>
    {rows.flatMap((row, y) =>
      [...row].map((char, x) =>
        char === "." ? null : (
          <rect key={`${x}-${y}`} x={x} y={top + y} width={1.02} height={1.02} {...fills[char]} />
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
