import { APP_NAME } from "@/lib/brand";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ARTICLES, getArticle, readingMinutes } from "@/content/articles";
import { RANKS } from "@/components/ascension/rank";

// Rendered per visit: the header changes for signed-in readers.
export const dynamic = "force-dynamic";

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const a = getArticle(params.slug);
  return a ? { title: `${a.title} · ${APP_NAME}`, description: a.summary } : {};
}

export default function ArticlePage({ params }: { params: { slug: string } }) {
  const article = getArticle(params.slug);
  if (!article) notFound();
  const color = RANKS.find((r) => r.key === article.grade)?.color;
  const i = ARTICLES.findIndex((a) => a.slug === article.slug);
  const next = ARTICLES[(i + 1) % ARTICLES.length]!;

  return (
    <article className="flex flex-col gap-6">
      <Link href="/articles" className="font-body text-body-sm text-mist-400 hover:text-mist-100">
        ← All articles
      </Link>
      <header className="flex flex-col gap-3">
        <p className="font-body text-body-sm text-mist-400">
          <span style={{ color }}>Grade {article.grade}</span> · {article.topic} · {readingMinutes(article)} min read
        </p>
        <h1 className="max-w-[22ch] font-display text-[2.25rem] leading-tight [text-wrap:balance] md:text-[2.75rem]">{article.title}</h1>
        <p className="max-w-[60ch] font-body text-lg text-mist-400">{article.summary}</p>
      </header>
      <div className="flex max-w-[66ch] flex-col gap-4 font-body text-body-md leading-relaxed text-mist-100">
        {article.blocks.map((b, k) =>
          "h" in b ? (
            <h2 key={k} className="mt-4 font-display text-display-md">
              {b.h}
            </h2>
          ) : "p" in b ? (
            <p key={k}>{b.p}</p>
          ) : (
            <ul key={k} className="flex list-disc flex-col gap-2 pl-6 marker:text-gold-500">
              {b.list.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )
        )}
      </div>
      <footer className="mt-6 border-t border-void-700 pt-6">
        <p className="font-body text-caption text-mist-400">General information, not medical advice.</p>
        <Link href={`/articles/${next.slug}`} className="mt-4 inline-block font-body text-body-md text-ion-500 hover:underline">
          Next: {next.title}
        </Link>
      </footer>
    </article>
  );
}
