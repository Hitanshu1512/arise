import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { listAchievementsForUser } from "@/services/gamificationService";
import { Badge } from "@/components/ui/badge";
import { enumToLabel } from "@/lib/format";
import { formatDate } from "@/lib/datetime";
import { getUserTimezone } from "@/services/characterService";

export default async function AchievementsPage() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return null;

  const [achievements, timeZone] = await Promise.all([listAchievementsForUser(userId), getUserTimezone(userId)]);
  const unlockedCount = achievements.filter((a) => a.unlockedAt).length;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-display-lg text-mist-100">Achievements</h1>
          <p className="font-body text-body-sm text-mist-400">
            {unlockedCount} / {achievements.length} unlocked
          </p>
        </div>
        <Link href="/quests" className="font-body text-body-sm text-mist-400 hover:text-mist-100">
          ← Quests
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {achievements.map((a) => {
          const isUnlocked = !!a.unlockedAt;
          // Hidden achievements stay discoverable (the slot is visible) but
          // don't reveal name/description until unlocked.
          const displayName = a.isHidden && !isUnlocked ? "???" : a.name;
          const displayDescription = a.isHidden && !isUnlocked ? "Secret achievement." : a.description;

          return (
            <div
              key={a.key}
              className={`rounded-card border p-4 ${isUnlocked ? "border-gold-500/40 bg-void-900" : "border-void-700 bg-void-900"}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className={`font-body text-body-md font-medium ${isUnlocked ? "text-gold-500" : "text-mist-100"}`}>
                    {displayName}
                  </p>
                  <p className="font-body text-body-sm text-mist-400">{displayDescription}</p>
                </div>
                <Badge variant="neutral">{enumToLabel(a.category)}</Badge>
              </div>

              {isUnlocked ? (
                <p className="mt-2 font-body text-caption text-mist-400">
                  Unlocked {formatDate(a.unlockedAt as Date, timeZone)}
                </p>
              ) : (
                !a.isHidden && (
                  <div className="mt-2">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-void-800">
                      <div className="h-full rounded-full bg-ion-500" style={{ width: `${Math.min(100, (a.progress / a.target) * 100)}%` }} />
                    </div>
                    <p className="mt-1 font-data text-caption text-mist-400">
                      {a.progress} / {a.target}
                    </p>
                  </div>
                )
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
