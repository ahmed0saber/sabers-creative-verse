import type { NextConfig } from "next";

// Static export only: `next build` writes plain HTML/CSS/JS to ./out.
// Any feature that needs a server (SSR, ISR, route handlers, middleware,
// server actions) makes the build fail, which keeps the site fully static.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
