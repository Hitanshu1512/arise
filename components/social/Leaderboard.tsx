import Link from "next/link";
import { EmptyState } from "@/components/shared/EmptyState";

export interface BoardRow {
  place: number;
  username: string;
  level: number;
  weeklyXp: number;
  isMe: boolean;
}

const MEDAL = ["#E8B04B", "#C0C7D6", "#CD7F4E"];

export function Leaderboard({ rows, linkProfiles = true }: { rows: BoardRow[]; linkProfiles?: boolean }) {
  if (rows.length <= 1 && rows[0]?.weeklyXp === 0) {
    return <EmptyState title="No XP this week yet" description="Finish a workout to get on the board." />;
  }
  const top = Math.max(1, ...rows.map((r) => r.weeklyXp));
  return (
    <ol className="flex flex-col gap-2" data-testid="leaderboard">
      {rows.map((r) => (
        <li
          key={r.username}
          className={`relative overflow-hidden rounded-card border px-4 py-3 ${r.isMe ? "border-ion-500/60 bg-ion-500/10" : "border-void-700 bg-void-900"}`}
        >
          <div aria-hidden="true" className="absolute inset-y-0 left-0 bg-gold-500/10" style={{ width: `${(r.weeklyXp / top) * 100}%` }} />
          <div className="relative flex items-center gap-4">
            <span className="w-8 font-display text-display-md" style={{ color: MEDAL[r.place - 1] ?? "#8E96B0" }}>
              {r.place}
            </span>
            <div className="flex flex-1 flex-col">
              {r.isMe || !linkProfiles ? (
                <span className="font-body text-body-md text-mist-100">{r.isMe ? `${r.username} (you)` : r.username}</span>
              ) : (
                <Link href={`/u/${encodeURIComponent(r.username)}`} className="font-body text-body-md text-mist-100 hover:text-ion-500">
                  {r.username}
                </Link>
              )}
              <span className="font-body text-caption text-mist-400">Level {r.level}</span>
            </div>
            <span className="font-data text-data-md text-gold-500">{r.weeklyXp} XP</span>
          </div>
        </li>
      ))}
    </ol>
  );
}
