import type { MetadataRoute } from "next";
import { lastUpdated, profile, siteUrl } from "@/data/profile";

// Static on purpose: the site is a static export, so no `new Date()` here.
export const dynamic = "force-static";

// Only the homepage, the main page to rank. /dev/ is an alternate view, and /ai/,
// /desktop/, /game/, /hacker/, /recruiter/ and /story/ are noindex, so listing them would
// send mixed signals.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${siteUrl}/`,
      lastModified: lastUpdated,
      changeFrequency: "monthly",
      priority: 1,
      images: [`${siteUrl}${profile.image}`, `${siteUrl}${profile.ogImage}`],
    },
  ];
}
