import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ArticleImages } from "@/components/blog/ArticleImages";
import { MarkAsReadButton, ReadLabel } from "@/components/blog/ReadStatus";
import { RecommendedArticles } from "@/components/blog/RecommendedArticles";
import Footer from "@/components/layout/Footer";
import MentorshipBanner from "@/components/layout/MentorshipBanner";
import { Badge } from "@/components/ui/badge";
import { profile, siteUrl } from "@/data/profile";
import { formatPostDate, getPosts } from "@/lib/blog";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

// A static export refuses a dynamic route with no pages, so while nothing is
// published one placeholder is built, and it renders the 404 page.
export function generateStaticParams() {
  const posts = getPosts();
  return posts.length > 0 ? posts.map(({ slug }) => ({ slug })) : [{ slug: "no-posts" }];
}

const findPost = async (params: Props["params"]) => {
  const slug = decodeURIComponent((await params).slug);
  return getPosts().find((post) => post.slug === slug) ?? notFound();
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, title, description, date, tags, cover } = await findPost(params);
  const images = [cover ?? profile.ogImage];
  return {
    title,
    description,
    keywords: tags,
    alternates: { canonical: `/blog/${slug}/` },
    openGraph: {
      type: "article",
      url: `/blog/${slug}/`,
      title,
      description,
      images,
      publishedTime: date,
      authors: [siteUrl],
      tags,
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const post = await findPost(params);
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    keywords: post.tags,
    image: new URL(post.cover ?? profile.ogImage, siteUrl).href,
    url: `${siteUrl}/blog/${post.slug}/`,
    author: { "@type": "Person", "@id": `${siteUrl}/#person`, name: profile.name, url: `${siteUrl}/` },
  };

  return (
    <div className="pt-[90px]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
      <article className="container mx-auto min-h-[70vh] max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <Link
          href="/blog/"
          className="mb-8 inline-flex items-center gap-1.5 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          All posts
        </Link>

        <header className="mb-10">
          <h1 dir="auto" className="mb-4 text-3xl font-bold leading-snug md:text-5xl md:leading-snug">{post.title}</h1>
          <p className="text-sm text-muted-foreground">
            <time dateTime={post.date}>{formatPostDate(post.date)}</time> · {post.readTime}
            <ReadLabel slug={post.slug} />
          </p>
          {post.tags.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <Badge key={tag} variant="secondary" className="text-xs">
                  {tag}
                </Badge>
              ))}
            </div>
          )}
          {post.cover && <img src={post.cover} alt="" className="mt-8 w-full rounded-lg border border-border" />}
        </header>

        <ArticleImages>
          <div dir="auto" className="prose max-w-none" dangerouslySetInnerHTML={{ __html: post.html }} />
        </ArticleImages>
        <MarkAsReadButton slug={post.slug} />
        <MentorshipBanner className="mt-16" />
        <RecommendedArticles
          currentSlug={post.slug}
          posts={getPosts()
            .filter(({ slug }) => slug !== post.slug)
            .map(({ slug, title, description, date, readTime }) => ({
              slug,
              title,
              description,
              date,
              dateLabel: formatPostDate(date),
              readTime,
            }))}
        />
      </article>
      <Footer />
    </div>
  );
}
