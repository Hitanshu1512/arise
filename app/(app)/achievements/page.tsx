import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { listAchievementsForUser } from "@/services/gamificationService";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import { ProgressBar } from "@/components/ui/progress";
import { buttonClass } from "@/components/ui/button";
import { IconShield, IconTarget } from "@/components/ui/icons";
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
    <div className="flex flex-col gap-8">
      <PageHeader
        icon={<IconShield size={24} />}
        title="Achievements"
        subtitle={`${unlockedCount} of ${achievements.length} unlocked. Some stay secret until you earn them.`}
        actions={
          <Link href="/quests" className={buttonClass("secondary", "sm")}>
            <IconTarget size={16} /> Quests
          </Link>
        }
      />

      <ProgressBar value={unlockedCount} max={Math.max(achievements.length, 1)} color="#E8B04B" label="Achievements unlocked" />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {achievements.map((a) => {
          const isUnlocked = !!a.unlockedAt;
          // Hidden achievements stay discoverable (the slot is visible) but
          // don't reveal name/description until unlocked.
          const displayName = a.isHidden && !isUnlocked ? "???" : a.name;
          const displayDescription = a.isHidden && !isUnlocked ? "Secret achievement." : a.description;

          return (
            <div
              key={a.key}
              className={`glass spotlight flex gap-3 rounded-card p-4 ${isUnlocked ? "!border-gold-500/40 shadow-[0_0_28px_-14px_rgba(232,176,75,0.6)]" : ""}`}
            >
              <span
                aria-hidden="true"
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-card ${isUnlocked ? "bg-gold-500/15 text-gold-500 shadow-[0_0_16px_-4px_rgba(232,176,75,0.7)]" : "bg-white/[0.04] text-mist-600"}`}
              >
                <IconShield size={22} />
              </span>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-2">
                  <p className={`font-body text-body-md font-medium ${isUnlocked ? "text-gold-500" : "text-mist-100"}`}>{displayName}</p>
                  <Badge variant="neutral" className="shrink-0">{enumToLabel(a.category)}</Badge>
                </div>
                <p className="font-body text-body-sm text-mist-400">{displayDescription}</p>

                {isUnlocked ? (
                  <p className="mt-2 font-body text-caption text-mist-400">Unlocked {formatDate(a.unlockedAt as Date, timeZone)}</p>
                ) : (
                  !a.isHidden && (
                    <div className="mt-3 flex items-center gap-3">
                      <ProgressBar className="h-1.5" value={a.progress} max={a.target} label={`${displayName} progress`} />
                      <span className="shrink-0 font-data text-caption text-mist-400">
                        {a.progress} / {a.target}
                      </span>
                    </div>
                  )
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
