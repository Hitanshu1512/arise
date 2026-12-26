import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getCharacterForUser, getUserTimezone } from "@/services/characterService";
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
  const [workouts, activeQuests, recentAchievements, recentPRs, recentSessions, skillPoints] = await Promise.all([
    listWorkoutsForUser(userId),
    listDashboardQuests(userId, now, timeZone),
    listRecentUnlockedAchievements(userId, 5),
    listRecentPersonalRecords(userId, 3),
    listSessionsForUser(userId, "COMPLETED", 3),
    getSkillPointsAvailableForUser(userId),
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

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-1">
        <SystemLine message={statusMessage} />
        {recentSessions.length === 0 && workouts.length === 0 && (
          <Link href="/welcome" className="font-body text-body-sm text-ion-500 hover:text-mist-100">
            New here? Take the 1-minute tour →
          </Link>
        )}
      </div>

      {/* Identity + momentum */}
      <section className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
        <div className="flex items-center gap-6">
          <AscensionRing level={character.level} currentXP={character.currentXP} xpToNextLevel={xpToNextLevel} />
          <div>
            <p className="font-body text-body-sm text-mist-400">{character.title}</p>
            <p className="font-data text-caption text-mist-400">
              {character.currentXP} / {xpToNextLevel} XP
            </p>
            <NextRankLine level={character.level} />
            <Link href="/skills" className="mt-1 inline-block font-body text-caption text-ion-500 hover:text-mist-100">
              {skillPoints > 0
                ? `${skillPoints} skill point${skillPoints === 1 ? "" : "s"} to spend →`
                : "Skill Trees →"}
            </Link>
          </div>
        </div>
        <StreakBadge streakCount={streakNow} longestStreak={character.longestStreak} />
      </section>

      {/* Today's actions */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section>
          <h2 className="mb-4 font-display text-display-md text-mist-100">Your Workouts</h2>
          <WorkoutList workouts={workouts} />
        </section>
        <section>
          <h2 className="mb-4 font-display text-display-md text-mist-100">Active Quests</h2>
          <p className="mb-2 font-data text-caption uppercase tracking-[0.2em] text-mist-400">Today</p>
          <QuestSummaryList quests={activeQuests.daily} emptyTitle="No daily quests" />
          <p className="mb-2 mt-4 font-data text-caption uppercase tracking-[0.2em] text-mist-400">This week</p>
          <QuestSummaryList quests={activeQuests.weekly} emptyTitle="All weekly quests done" />
        </section>
      </div>

      {/* Character sheet */}
      <section>
        <h2 className="mb-4 font-display text-display-md text-mist-100">Core Stats</h2>
        <StatGrid stats={character.stats} />
      </section>

      {/* Recognition */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section>
          <h2 className="mb-4 font-display text-display-md text-mist-100">Recent Achievements</h2>
          <RecentAchievementsStrip achievements={recentAchievements} timeZone={timeZone} />
        </section>
        <section>
          <h2 className="mb-4 font-display text-display-md text-mist-100">Personal Records</h2>
          <RecentPRsList records={recentPRs} />
        </section>
      </div>

      {/* History */}
      <section>
        <h2 className="mb-4 font-display text-display-md text-mist-100">Recent Workouts</h2>
        <RecentHistoryList sessions={recentHistoryItems} timeZone={timeZone} />
      </section>
    </div>
  );
}
