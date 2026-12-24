// The pixel character, used by the journey avatar and by Game mode.

// One character per pixel; "." is transparent.
export const BODY = [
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
export const LEGS_A = ["..PPP..PPP..", "..PPP..PPP..", "..BBB..BBB.."];
export const LEGS_B = ["...PPPPPP...", "..PP....PP..", ".BBB....BBB."];

// Mouth: closed (one row), then open (two rows).
export const MOUTH_A = ["....MM......"];
export const MOUTH_B = ["....MM......", "....MM......"];

export const PIXEL_COLORS: Record<string, string> = {
  H: "#4a3427",
  S: "#e3b08c",
  G: "#1d1d22",
  E: "#dbe8f5",
  M: "#8a3b2e",
  T: "#2563eb",
  P: "#3a4660",
  B: "#22262e",
};
