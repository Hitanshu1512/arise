import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { listQuestsForUser } from "@/services/gamificationService";
import { getUserTimezone } from "@/services/characterService";
import { getQuestDisplayStatus } from "@/services/questEngine";
import { PageHeader } from "@/components/ui/page-header";
import { ProgressBar } from "@/components/ui/progress";
import { buttonClass } from "@/components/ui/button";
import { IconCheck, IconShield, IconTarget } from "@/components/ui/icons";

export default async function QuestsPage() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return null;

  const now = new Date();
  const timeZone = await getUserTimezone(userId);
  const quests = await listQuestsForUser(userId, now, timeZone);

  const groups = ([
    { period: "DAILY", title: "Today", note: "Resets at midnight", color: "#7C5CFF" },
    { period: "WEEKLY", title: "This week", note: "Resets Monday", color: "#38BDF8" },
  ] as const).map((group) => {
    const items = quests
      .filter((q) => q.period === group.period)
      .map((quest) => ({ quest, status: getQuestDisplayStatus(quest.status as "IN_PROGRESS" | "COMPLETED", quest.periodEnd, now) }));
    const cleared = items.filter((i) => i.status === "COMPLETED").length;
    const xpLeft = items.filter((i) => i.status === "IN_PROGRESS").reduce((sum, i) => sum + i.quest.xpReward, 0);
    return { ...group, items, cleared, xpLeft };
  });

  return (
    <div className="flex flex-col gap-10">
      <PageHeader
        icon={<IconTarget size={24} />}
        title="Quests"
        subtitle="Short goals that refresh every day and every week. Clear them for bonus XP."
        actions={
          <Link href="/achievements" className={buttonClass("secondary", "sm")}>
            <IconShield size={16} /> Achievements
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-4">
        {groups.map((g) => (
          <div key={g.period} className="glass spotlight relative overflow-hidden rounded-card p-4 md:p-5">
            <div aria-hidden="true" className="absolute -right-10 -top-10 h-28 w-28 rounded-full opacity-30 blur-2xl" style={{ background: g.color }} />
            <p className="relative font-body text-sm font-medium text-mist-400">{g.title}</p>
            <p className="relative mt-1 font-data text-data-lg text-mist-100">
              {g.cleared}
              <span className="text-mist-600"> / {g.items.length}</span>
            </p>
            <p className="relative mt-1 font-body text-caption text-mist-400">
              {g.xpLeft > 0 ? <span className="text-gold-500">+{g.xpLeft} XP</span> : "All cleared"}
              {g.xpLeft > 0 && " still to earn"}
            </p>
          </div>
        ))}
      </div>

      {groups.map((group) => {
        if (group.items.length === 0) return null;
        return (
          <section key={group.period} className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between">
              <h2 className="font-display text-xl text-mist-100 md:text-2xl">{group.title}</h2>
              <p className="font-body text-caption text-mist-400">{group.note}</p>
            </div>
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
              {group.items.map(({ quest, status }) => {
                const done = status === "COMPLETED";
                const expired = status === "EXPIRED";
                return (
                  <div
                    key={quest.key}
                    className={`glass spotlight flex gap-4 rounded-card p-4 ${done ? "!border-verdant-500/40 shadow-[0_0_26px_-14px_rgba(74,222,128,0.7)]" : ""} ${expired ? "opacity-60" : ""}`}
                  >
                    <QuestOrb progress={quest.progress} target={quest.target} done={done} color={group.color} />
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-body text-body-md font-medium text-mist-100">{quest.name}</p>
                        <span className="shrink-0 rounded-full border border-gold-500/30 bg-gold-500/10 px-2 py-0.5 font-data text-caption text-gold-500">
                          +{quest.xpReward} XP
                        </span>
                      </div>
                      <p className="font-body text-body-sm text-mist-400">{quest.description}</p>
                      <div className="mt-3 flex items-center gap-3">
                        <ProgressBar value={quest.progress} max={quest.target} color={done ? "#4ADE80" : group.color} label={`${quest.name} progress`} />
                        <span className="shrink-0 font-data text-caption text-mist-400">
                          {quest.progress} / {quest.target}
                        </span>
                      </div>
                      {done && <p className="mt-2 font-body text-caption font-medium text-verdant-500">Complete</p>}
                      {expired && <p className="mt-2 font-body text-caption text-mist-400">Expired</p>}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}

// Small ring showing how far along a quest is; a check when it's cleared.
function QuestOrb({ progress, target, done, color }: { progress: number; target: number; done: boolean; color: string }) {
  const r = 18;
  const c = 2 * Math.PI * r;
  const pct = target > 0 ? Math.min(progress / target, 1) : 0;
  const stroke = done ? "#4ADE80" : color;
  return (
    <div className="relative h-12 w-12 shrink-0" aria-hidden="true">
      <svg width="48" height="48" viewBox="0 0 48 48" className="-rotate-90">
        <circle cx="24" cy="24" r={r} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="4" />
        <circle cx="24" cy="24" r={r} fill="none" stroke={stroke} strokeWidth="4" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct)} style={{ filter: `drop-shadow(0 0 4px ${stroke})` }} />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center" style={{ color: stroke }}>
        {done ? <IconCheck size={18} /> : <IconTarget size={16} />}
      </span>
    </div>
  );
}
