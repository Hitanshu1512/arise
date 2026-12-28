import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getCharacterForUser, getUserTimezone, getWeightUnit } from "@/services/characterService";
import { listWorkoutsForUser } from "@/services/workoutService";
import { listSessionsForUser, computeSessionSummary } from "@/services/sessionService";
import { listDashboardQuests, listRecentUnlockedAchievements } from "@/services/gamificationService";
import { listRecentPersonalRecords } from "@/services/personalRecordService";
import { getSkillPointsAvailableForUser } from "@/services/skillService";
import Link from "next/link";
import { AscensionRing } from "@/components/ascension/AscensionRing";
import { StatGrid } from "@/components/dashboard/StatGrid";
import { StreakBadge } from "@/components/dashboard/StreakBadge";
import { WorkoutList } from "@/components/dashboard/WorkoutList";
import { QuestSummaryList } from "@/components/dashboard/QuestSummaryList";
import { RecentAchievementsStrip } from "@/components/dashboard/RecentAchievementsStrip";
import { RecentPRsList } from "@/components/dashboard/RecentPRsList";
import { RecentHistoryList } from "@/components/dashboard/RecentHistoryList";
import { ErrorMessage } from "@/components/shared/ErrorMessage";
import { xpRequiredForLevel } from "@/config/progression";
import { NextRankLine } from "@/components/ascension/NextRankLine";
import { SystemLine } from "@/components/shared/SystemLine";
import { dashboardMessage } from "@/lib/system-messages";
import { toLocalDateKey } from "@/lib/datetime";
import { currentStreak } from "@/services/progressionEngine";
import { getRankForLevel } from "@/components/ascension/rank";
import { ProgressBar } from "@/components/ui/progress";
import { SectionTitle } from "@/components/ui/section-title";
import { buttonClass } from "@/components/ui/button";
import { IconBolt, IconClock, IconDumbbell, IconShield, IconTarget, IconTree, IconTrophy } from "@/components/ui/icons";

// The full Character Status dashboard — every section here is backed by a
// real system built in Phases 1-6 (no placeholders). Hierarchy follows the
// original design doc (§14): identity/momentum first, today's actions
// second, the character sheet third, recognition (achievements/PRs) fourth,
// history last — matching how often each thing is actually useful to see.
export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;

  if (!userId) {
    return <ErrorMessage message="You need to be signed in to view your dashboard." />;
  }

  const character = await getCharacterForUser(userId);

  if (!character) {
    return (
      <ErrorMessage message="No character profile found for this account. Try signing out and back in — if this persists, the signup flow may not have completed correctly." />
    );
  }

  const now = new Date();
  const timeZone = await getUserTimezone(userId);
  const [workouts, activeQuests, recentAchievements, recentPRs, recentSessions, skillPoints, weightUnit] = await Promise.all([
    listWorkoutsForUser(userId),
    listDashboardQuests(userId, now, timeZone),
    listRecentUnlockedAchievements(userId, 5),
    listRecentPersonalRecords(userId, 3),
    listSessionsForUser(userId, "COMPLETED", 3),
    getSkillPointsAvailableForUser(userId),
    getWeightUnit(userId),
  ]);

  const xpToNextLevel = xpRequiredForLevel(character.level);
  const recentHistoryItems = recentSessions.map((s) => {
    const summary = computeSessionSummary(s);
    return {
      id: s.id,
      workoutName: s.workoutName,
      completedAt: s.completedAt,
      totalSets: summary.totalSets,
      durationSeconds: summary.durationSeconds,
    };
  });

  const todayKey = toLocalDateKey(now, timeZone);
  const streakNow = currentStreak(character, todayKey);
  const statusMessage = dashboardMessage({
    hasCompletedWorkout: recentSessions.length > 0,
    streakCount: character.streakCount,
    lastStreakDate: character.lastStreakDate,
    todayKey,
  });

  const rank = getRankForLevel(character.level);
  const username = session?.user?.name ?? "";

  return (
    <div className="flex flex-col gap-10">
      {/* Identity + momentum */}
      <section data-tilt className="glass relative overflow-hidden rounded-[20px] p-6 md:p-8">
        <div aria-hidden="true" className="absolute -left-20 -top-24 h-72 w-72 rounded-full opacity-30 blur-3xl" style={{ background: rank.color }} />
        <div aria-hidden="true" className="absolute -bottom-24 right-0 h-64 w-64 rounded-full bg-ion-500/25 blur-3xl" />
        <div className="relative flex flex-col gap-8 md:flex-row md:items-center">
          <div className="relative shrink-0 self-center md:self-auto">
            <div aria-hidden="true" className="absolute inset-3 rounded-full blur-2xl" style={{ background: `${rank.color}40` }} />
            <div className="relative">
              <AscensionRing level={character.level} currentXP={character.currentXP} xpToNextLevel={xpToNextLevel} size={176} />
            </div>
          </div>

          <div className="flex min-w-0 flex-1 flex-col gap-4">
            <div>
              <SystemLine message={statusMessage} />
              <h1 className="text-sheen mt-2 font-display text-[2rem] font-semibold leading-tight md:text-display-lg">
                {username ? `Welcome back, ${username}` : "Welcome back"}
              </h1>
              <p className="mt-1 font-body text-body-sm text-mist-400">
                <span className="text-gold-500">{character.title}</span> · Level {character.level}
              </p>
            </div>

            <div className="max-w-md">
              <div className="mb-1.5 flex items-baseline justify-between font-data text-caption text-mist-400">
                <span>XP to level {character.level + 1}</span>
                <span>
                  {character.currentXP} / {xpToNextLevel} XP
                </span>
              </div>
              <ProgressBar value={character.currentXP} max={xpToNextLevel} color="#E8B04B" label="XP to next level" />
              <div className="mt-1.5">
                <NextRankLine level={character.level} />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <StreakBadge streakCount={streakNow} longestStreak={character.longestStreak} />
              <Link
                href="/skills"
                className="inline-flex items-center gap-1.5 rounded-full border border-ion-500/40 bg-ion-500/10 px-3 py-1 font-body text-sm font-medium text-ion-500 transition-colors hover:bg-ion-500/20"
              >
                <IconTree size={16} />
                {skillPoints > 0 ? `${skillPoints} skill point${skillPoints === 1 ? "" : "s"} to spend` : "Skill Trees"}
              </Link>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link href="/workouts" className={buttonClass("primary")}>
                <IconDumbbell size={18} /> Start a workout
              </Link>
              <Link href={recentSessions.length === 0 && workouts.length === 0 ? "/welcome" : "/workouts/library"} className={buttonClass("secondary")}>
                {recentSessions.length === 0 && workouts.length === 0 ? "Take the 1-minute tour" : "Starter workouts"}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Today's actions */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <section>
          <SectionTitle icon={<IconDumbbell />} href="/workouts">
            Your workouts
          </SectionTitle>
          <WorkoutList workouts={workouts} />
        </section>
        <section>
          <SectionTitle icon={<IconTarget />} href="/quests">
            Active quests
          </SectionTitle>
          <p className="mb-2 font-body text-sm font-medium text-mist-400">Today</p>
          <QuestSummaryList quests={activeQuests.daily} emptyTitle="No daily quests" />
          <p className="mb-2 mt-5 font-body text-sm font-medium text-mist-400">This week</p>
          <QuestSummaryList quests={activeQuests.weekly} emptyTitle="All weekly quests done" />
        </section>
      </div>

      {/* Character sheet */}
      <section>
        <SectionTitle icon={<IconBolt />}>Core stats</SectionTitle>
        <StatGrid stats={character.stats} />
      </section>

      {/* Recognition */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <section>
          <SectionTitle icon={<IconShield />} href="/achievements">
            Recent achievements
          </SectionTitle>
          <RecentAchievementsStrip achievements={recentAchievements} timeZone={timeZone} />
        </section>
        <section>
          <SectionTitle icon={<IconTrophy />} href="/records">
            Personal records
          </SectionTitle>
          <RecentPRsList records={recentPRs} unit={weightUnit} />
        </section>
      </div>

      {/* History */}
      <section>
        <SectionTitle icon={<IconClock />} href="/history">
          Recent workouts
        </SectionTitle>
        <RecentHistoryList sessions={recentHistoryItems} timeZone={timeZone} />
      </section>
    </div>
  );
}
