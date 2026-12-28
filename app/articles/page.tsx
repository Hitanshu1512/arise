import { APP_NAME } from "@/lib/brand";
import Link from "next/link";
import type { Metadata } from "next";
import { ARTICLES, readingMinutes } from "@/content/articles";
import { RANKS } from "@/components/ascension/rank";
import { RankEmblem } from "@/components/landing/RankEmblem";
import { PageHeader } from "@/components/ui/page-header";
import { IconBook } from "@/components/ui/icons";

export const metadata: Metadata = { title: `Articles · ${APP_NAME}`, description: `Short, plain guides to training, recovery and how ${APP_NAME} works.` };

export default function ArticlesPage() {
  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        icon={<IconBook size={24} />}
        title="Articles"
        subtitle="Short guides to training, recovery and how the app works. The crest shows who each is written for: E is for beginners."
      />
      <ul className="grid grid-cols-1 gap-4 md:grid-cols-2" data-testid="article-list">
        {ARTICLES.map((a) => {
          const rank = RANKS.find((r) => r.key === a.grade);
          const color = rank?.color ?? "#8E96B0";
          return (
            <li key={a.slug}>
              <Link href={`/articles/${a.slug}`} className="glass spotlight group relative flex h-full gap-4 overflow-hidden rounded-card p-5">
                <div aria-hidden="true" className="absolute -right-10 -top-10 h-32 w-32 rounded-full opacity-20 blur-3xl" style={{ background: color }} />
                <span className="relative shrink-0" aria-label={`Grade ${a.grade}`} style={{ filter: `drop-shadow(0 0 10px ${color}55)` }}>
                  {rank && <RankEmblem rank={rank.key} color={color} size={52} />}
                </span>
                <span className="relative flex flex-col gap-1.5">
                  <span className="font-display text-xl text-mist-100 transition-colors group-hover:text-gold-500">{a.title}</span>
                  <span className="font-body text-body-sm text-mist-400">{a.summary}</span>
                  <span className="mt-auto pt-1 font-body text-caption text-mist-600">
                    <span style={{ color }}>Grade {a.grade}</span> · {a.topic} · {readingMinutes(a)} min read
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
