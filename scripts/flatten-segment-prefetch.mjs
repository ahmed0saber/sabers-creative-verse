// Next.js 16 static export writes per-segment prefetch data as nested files,
// e.g. out/dev/__next.dev/__PAGE__.txt, but the client router requests the
// flattened name out/dev/__next.dev.__PAGE__.txt. On a static host that is a
// 404, so client-side navigation falls back to full page loads.
// This copies every nested segment file to its flattened name as well.
import fs from "node:fs";
import path from "node:path";

const outDir = path.resolve(process.argv[2] ?? "out");
let copied = 0;

const walkFiles = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walkFiles(full) : [full];
  });

const visit = (dir) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const full = path.join(dir, entry.name);
    if (entry.name.startsWith("__next.")) {
      for (const file of walkFiles(full)) {
        const rel = path.relative(full, file).split(path.sep).join(".");
        const target = path.join(dir, `${entry.name}.${rel}`);
        if (!fs.existsSync(target)) {
          fs.copyFileSync(file, target);
          copied++;
        }
      }
    } else if (entry.name !== "_next") {
      visit(full);
    }
  }
};

if (!fs.existsSync(outDir)) {
  console.error(`flatten-segment-prefetch: ${outDir} does not exist`);
  process.exit(1);
}
visit(outDir);
console.log(`flatten-segment-prefetch: wrote ${copied} file(s)`);
