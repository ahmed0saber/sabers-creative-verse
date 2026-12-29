import type { MetadataRoute } from "next";
import { lastUpdated, profile, siteUrl } from "@/data/profile";
import { getPosts } from "@/lib/blog";

// Static on purpose: the site is a static export, so no `new Date()` here.
export const dynamic = "force-static";

// The homepage, the main page to rank, and the blog once it has posts. /dev/ is an alternate view, and /ai/,
// /desktop/, /game/, /hacker/, /recruiter/ and /story/ are noindex, so listing them would
// send mixed signals.
export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getPosts();

  return [
    {
      url: `${siteUrl}/`,
      lastModified: lastUpdated,
      changeFrequency: "monthly",
      priority: 1,
      images: [`${siteUrl}${profile.image}`, `${siteUrl}${profile.ogImage}`],
    },
    ...(posts.length > 0 ? [{ url: `${siteUrl}/blog/`, lastModified: posts[0].date }] : []),
    ...posts.map((post) => ({
      url: `${siteUrl}/blog/${encodeURIComponent(post.slug)}/`,
      lastModified: post.date,
    })),
  ];
}
