import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { listQuestsForUser } from "@/services/gamificationService";
import { getUserTimezone } from "@/services/characterService";
import { getQuestDisplayStatus } from "@/services/questEngine";
import { enumToLabel } from "@/lib/format";
import { Badge } from "@/components/ui/badge";

export default async function QuestsPage() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return null;

  const now = new Date();
  const timeZone = await getUserTimezone(userId);
  const quests = await listQuestsForUser(userId, now, timeZone);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-display-lg text-mist-100">Quests</h1>
        <Link href="/achievements" className="font-body text-body-sm text-mist-400 hover:text-mist-100">
          Achievements →
        </Link>
      </div>

      {([
        { period: "DAILY", title: "Today", note: "Resets at midnight" },
        { period: "WEEKLY", title: "This week", note: "Resets Monday" },
      ] as const).map((group) => {
        const groupQuests = quests.filter((q) => q.period === group.period);
        if (groupQuests.length === 0) return null;
        return (
          <section key={group.period} className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between">
              <h2 className="font-display text-display-md text-mist-100">{group.title}</h2>
              <p className="font-data text-caption uppercase tracking-[0.2em] text-mist-400">{group.note}</p>
            </div>
            {groupQuests.map((quest) => {
              const displayStatus = getQuestDisplayStatus(quest.status as "IN_PROGRESS" | "COMPLETED", quest.periodEnd, now);
              const pct = Math.min(100, Math.round((quest.progress / quest.target) * 100));

              return (
                <div key={quest.key} className="rounded-card border border-void-700 bg-void-900 p-4">
                  <div className="mb-2 flex items-start justify-between gap-2">
                    <div>
                      <Badge variant="ion">{enumToLabel(quest.period)} QUEST</Badge>
                      <p className="mt-1 font-body text-body-md font-medium text-mist-100">{quest.name}</p>
                      <p className="font-body text-body-sm text-mist-400">{quest.description}</p>
                    </div>
                    {displayStatus === "COMPLETED" && <Badge variant="verdant">✓ Complete</Badge>}
                    {displayStatus === "EXPIRED" && <Badge variant="neutral">Expired</Badge>}
                  </div>

                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-void-800">
                    <div
                      className={`h-full rounded-full ${displayStatus === "COMPLETED" ? "bg-verdant-500" : "bg-ion-500"}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="mt-1 flex items-center justify-between">
                    <p className="font-data text-caption text-mist-400">
                      {quest.progress} / {quest.target}
                    </p>
                    <p className="font-body text-caption text-gold-500">+{quest.xpReward} XP</p>
                  </div>
                </div>
              );
            })}
          </section>
        );
      })}
    </div>
  );
}
