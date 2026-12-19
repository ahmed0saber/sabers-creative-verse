// Builds the static site with localhost as the base URL, so canonical,
// og:image, JSON-LD and the sitemap point at the local preview server.
// Used by `pnpm preview:local`. Never deploy this build.
import { spawnSync } from "node:child_process";

const result = spawnSync("pnpm", ["run", "build"], {
  stdio: "inherit",
  shell: true,
  env: { ...process.env, NEXT_PUBLIC_SITE_URL: "http://localhost:8080" },
});
process.exit(result.status ?? 1);
