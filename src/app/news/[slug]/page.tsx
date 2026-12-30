import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Article } from "@/components/Article";
import { Footer } from "@/components/Footer";
import { FloatNav } from "@/components/Nav";
import { Sprite } from "@/components/ui";
import { getNewsArticle, getSiteConfig } from "@/lib/cms";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const hit = await getNewsArticle((await params).slug);
  if (!hit) return {};
  const { article } = hit;
  return {
    title: `${article.title} | AML Consumer Care Ltd`,
    description: article.summary,
    openGraph: { title: article.title, description: article.summary, images: [article.coverSrc], type: "article" },
  };
}

/** One page for every article. Content comes from MySQL (with static fallback), layout from the Article template. */
export default async function NewsArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const [hit, site] = await Promise.all([getNewsArticle((await params).slug), getSiteConfig()]);
  if (!hit) notFound();
  return (
    <>
      <Sprite />
      <FloatNav />
      <div className="page career">
        <Article article={hit.article} more={hit.more} />
        <Footer contact={site.contact} tagline={site.footer.tagline} credit={site.footer.credit} />
      </div>
    </>
  );
}
