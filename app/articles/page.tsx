import { APP_NAME } from "@/lib/brand";
import Link from "next/link";
import type { Metadata } from "next";
import { ARTICLES, readingMinutes } from "@/content/articles";
import { RANKS } from "@/components/ascension/rank";

export const metadata: Metadata = { title: `Articles · ${APP_NAME}`, description: `Short, plain guides to training, recovery and how ${APP_NAME} works.` };

export default function ArticlesPage() {
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="mb-2 font-display text-display-lg">Articles</h1>
        <p className="max-w-[60ch] font-body text-body-md text-mist-400">
          Short guides to training, recovery and how the app works. The letter is the level of the reader it&apos;s written for:
          E is for beginners.
        </p>
      </div>
      <ul className="flex flex-col divide-y divide-void-700 border-y border-void-700" data-testid="article-list">
        {ARTICLES.map((a) => {
          const color = RANKS.find((r) => r.key === a.grade)?.color;
          return (
            <li key={a.slug}>
              <Link href={`/articles/${a.slug}`} className="group flex gap-5 py-5">
                <span className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-button border font-data text-data-md" style={{ color, borderColor: color }} aria-label={`Grade ${a.grade}`}>
                  {a.grade}
                </span>
                <span className="flex flex-col gap-1">
                  <span className="font-display text-display-md group-hover:text-gold-500">{a.title}</span>
                  <span className="max-w-[60ch] font-body text-body-md text-mist-400">{a.summary}</span>
                  <span className="font-body text-caption text-mist-400">
                    {a.topic} · {readingMinutes(a)} min read
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
