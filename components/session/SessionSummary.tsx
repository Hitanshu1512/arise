import { Badge } from "@/components/ui/badge";
import { AscensionRing } from "@/components/ascension/AscensionRing";
import { enumToLabel, prMetricLabel, formatPRValue, formatDuration } from "@/lib/format";
import { formatDate } from "@/lib/datetime";
import { rankReached } from "@/components/ascension/rank";
import { summaryHeadline } from "@/lib/system-messages";
import { SystemLine } from "@/components/shared/SystemLine";
import { formatWeight, kgToDisplay, unitLabel, type WeightUnit } from "@/lib/units";
import { IconCheck, IconClock, IconShield, IconTarget, IconTrophy } from "@/components/ui/icons";
import { statColor } from "@/config/stat-colors";

interface SessionSummaryProps {
  unit?: WeightUnit;
  workoutName: string;
  startedAt: string;
  timeZone: string;
  completedAt: string | null;
  totalSets: number;
  totalReps: number;
  totalVolume: number;
  durationSeconds: number | null;
  personalRecords: Array<{ exerciseId: string; exerciseName: string; metricType: string; value: number; isBaseline: boolean }>;
  exercises: Array<{
    id: string;
    exerciseName: string;
    notes: string | null;
    sets: Array<{ setNumber: number; weight: number | null; reps: number | null; rpe: number | null; completed: boolean }>;
  }>;
  progression: {
    xpEarned: number;
    skillBonusXP: number;
    totalXpEarned: number;
    previousLevel: number;
    newLevel: number;
    leveledUp: boolean;
    currentXP: number;
    xpToNextLevel: number;
    statGains: Record<string, number>;
    streak: { current: number; longest: number } | null;
    completedQuests: Array<{ key: string; name: string; xpReward: number }>;
    unlockedAchievements: Array<{ key: string; name: string; xpReward: number }>;
  } | null;
}

export function SessionSummary({
  unit = "KG",
  workoutName,
  startedAt,
  timeZone,
  totalSets,
  totalReps,
  totalVolume,
  durationSeconds,
  personalRecords,
  exercises,
  progression,
}: SessionSummaryProps) {
  const durationLabel = formatDuration(durationSeconds);
  const newRank = progression ? rankReached(progression.previousLevel, progression.newLevel) : null;
  const headline = progression
    ? summaryHeadline({
        seed: `${workoutName}|${startedAt}`,
        rankReachedName: newRank?.name ?? null,
        leveledUp: progression.leveledUp,
        newLevel: progression.newLevel,
        isFirstWorkout: progression.unlockedAchievements.some((a) => a.key === "first-workout"),
        streakCount: progression.streak?.current ?? null,
      })
    : null;
  const improvements = personalRecords.filter((pr) => !pr.isBaseline);
  const baselinesByExercise = Object.entries(
    personalRecords
      .filter((pr) => pr.isBaseline)
      .reduce<Record<string, typeof personalRecords>>((acc, pr) => {
        (acc[pr.exerciseName] ??= []).push(pr);
        return acc;
      }, {})
  );

  return (
    <div className="flex flex-col gap-8">
      <div>
        <p className="flex items-center gap-2 font-body text-caption font-medium text-verdant-500">
          <IconCheck size={14} /> Workout complete
        </p>
        <h1 className="text-sheen mt-1 font-display text-[2rem] font-semibold leading-tight md:text-display-lg">{workoutName}</h1>
        <p className="font-body text-body-sm text-mist-400">{formatDate(startedAt, timeZone, "dateTime")}</p>
      </div>

      {progression && (
        <div className="glass relative flex flex-col items-center gap-4 overflow-hidden rounded-[20px] !border-gold-500/40 p-6 text-center shadow-[0_0_60px_-24px_rgba(232,176,75,0.7)] md:p-10">
          <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-0 h-64 w-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold-500/25 blur-3xl" />
          {headline && <SystemLine message={headline} align="center" />}
          <p className="relative font-display text-display-xl text-gold-500 [text-shadow:0_0_32px_rgba(232,176,75,0.55)]">+{progression.totalXpEarned} XP</p>
          {progression.totalXpEarned !== progression.xpEarned && (
            <p className="font-body text-caption text-mist-400">
              {progression.xpEarned} from the workout + {progression.totalXpEarned - progression.xpEarned} from quests and achievements
            </p>
          )}
          {progression.skillBonusXP > 0 && (
            <p className="font-body text-caption text-ion-500" data-testid="skill-bonus-xp">
              Workout XP includes +{progression.skillBonusXP} from your skills
            </p>
          )}
          {progression.streak && progression.streak.current > 0 && (
            <p className="font-body text-body-md text-mist-100">
              {progression.streak.current} day streak
              {progression.streak.longest > progression.streak.current && (
                <span className="text-mist-400"> · best {progression.streak.longest}</span>
              )}
            </p>
          )}
          {progression.leveledUp && (
            <Badge variant="gold">Level Up! Now Level {progression.newLevel}</Badge>
          )}
          {newRank && (
            <span
              className="animate-rank-reveal rounded-full border px-3 py-1 font-body text-caption uppercase tracking-wide"
              style={{ color: newRank.color, borderColor: newRank.color }}
              data-testid="rank-up"
            >
              New rank: {newRank.name}
            </span>
          )}
          <div className="flex items-center gap-4">
            <AscensionRing
              level={progression.newLevel}
              currentXP={progression.currentXP}
              xpToNextLevel={progression.xpToNextLevel}
              size={100}
            />
            <p className="font-data text-body-sm text-mist-400">
              {progression.currentXP} / {progression.xpToNextLevel} XP
            </p>
          </div>
          {Object.keys(progression.statGains).length > 0 && (
            <div className="flex flex-wrap justify-center gap-2">
              {Object.entries(progression.statGains).map(([statKey, gain]) => (
                <span
                  key={statKey}
                  className="rounded-full border px-2.5 py-0.5 font-body text-caption font-medium"
                  style={{ color: statColor(enumToLabel(statKey)), borderColor: `${statColor(enumToLabel(statKey))}55`, background: `${statColor(enumToLabel(statKey))}14` }}
                >
                  {enumToLabel(statKey)} +{gain}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="glass spotlight rounded-card p-4">
          <p className="font-body text-sm font-medium text-mist-400">Duration</p>
          <p className="mt-1 font-data text-data-md text-mist-100">{durationLabel}</p>
        </div>
        <div className="glass spotlight rounded-card p-4">
          <p className="font-body text-sm font-medium text-mist-400">Total sets</p>
          <p className="mt-1 font-data text-data-md text-mist-100">{totalSets}</p>
        </div>
        <div className="glass spotlight rounded-card p-4">
          <p className="font-body text-sm font-medium text-mist-400">Total reps</p>
          <p className="mt-1 font-data text-data-md text-mist-100">{totalReps}</p>
        </div>
        <div className="glass spotlight rounded-card p-4">
          <p className="font-body text-sm font-medium text-mist-400">Volume</p>
          <p className="mt-1 font-data text-data-md text-mist-100">
            {kgToDisplay(totalVolume, unit).toLocaleString()} <span className="text-caption text-mist-400">{unitLabel(unit)}</span>
          </p>
        </div>
      </div>

      {improvements.length > 0 && (
        <div>
          <h2 className="mb-3 flex items-center gap-2 font-display text-xl text-mist-100"><IconTrophy className="text-gold-500" /> New personal records</h2>
          <div className="flex flex-col gap-2">
            {improvements.map((pr) => (
              <div key={`${pr.exerciseId}-${pr.metricType}`} className="glass spotlight rounded-card !border-gold-500/40 shadow-[0_0_28px_-14px_rgba(232,176,75,0.55)] p-3">
                <p className="font-body text-body-md font-medium text-mist-100">{pr.exerciseName}</p>
                <p className="font-body text-caption text-gold-500">
                  {prMetricLabel(pr.metricType)}: {formatPRValue(pr.metricType, pr.value, unit)}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {baselinesByExercise.length > 0 && (
        <div>
          <h2 className="mb-1 font-display text-xl text-mist-100">Baselines recorded</h2>
          <p className="mb-2 font-body text-caption text-mist-400">
            First time logging these — beat them next time for a new personal record.
          </p>
          <div className="flex flex-col gap-2">
            {baselinesByExercise.map(([exerciseName, records]) => (
              <div key={exerciseName} className="glass spotlight rounded-card p-3">
                <p className="font-body text-body-md font-medium text-mist-100">{exerciseName}</p>
                <p className="font-body text-caption text-mist-400">
                  {records.map((pr) => `${prMetricLabel(pr.metricType)} ${formatPRValue(pr.metricType, pr.value, unit)}`).join(" · ")}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {progression && progression.completedQuests.length > 0 && (
        <div>
          <h2 className="mb-3 flex items-center gap-2 font-display text-xl text-mist-100"><IconTarget className="text-ion-500" /> Quests completed</h2>
          <div className="flex flex-col gap-2">
            {progression.completedQuests.map((q) => (
              <div key={q.key} className="flex items-center justify-between glass spotlight rounded-card !border-ion-500/40 p-3">
                <p className="font-body text-body-md font-medium text-mist-100">{q.name}</p>
                <p className="font-body text-caption text-gold-500">+{q.xpReward} XP</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {progression && progression.unlockedAchievements.length > 0 && (
        <div>
          <h2 className="mb-3 flex items-center gap-2 font-display text-xl text-mist-100"><IconShield className="text-gold-500" /> Achievements unlocked</h2>
          <div className="flex flex-col gap-2">
            {progression.unlockedAchievements.map((a) => (
              <div key={a.key} className="flex items-center justify-between glass spotlight rounded-card !border-gold-500/40 shadow-[0_0_28px_-14px_rgba(232,176,75,0.55)] p-3">
                <p className="font-body text-body-md font-medium text-mist-100">{a.name}</p>
                <p className="font-body text-caption text-gold-500">+{a.xpReward} XP</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3">
        <h2 className="flex items-center gap-2 font-display text-xl text-mist-100"><IconClock className="text-ion-500" /> Exercises</h2>
        {exercises.map((ex) => (
          <div key={ex.id} className="glass spotlight rounded-card p-4">
            <p className="font-body text-body-md font-medium text-mist-100">{ex.exerciseName}</p>
            {ex.notes && <p className="font-body text-caption text-mist-400">&ldquo;{ex.notes}&rdquo;</p>}
            <div className="mt-2 flex flex-col gap-1">
              {ex.sets.map((set) => (
                <div key={set.setNumber} className="flex items-center gap-3 font-data text-body-sm text-mist-100">
                  <span className="w-6 text-mist-400">{set.setNumber}</span>
                  <span>{set.weight != null ? formatWeight(set.weight, unit) : "–"} × {set.reps ?? "–"}</span>
                  {set.rpe && <span className="text-mist-400">RPE {set.rpe}</span>}
                  {!set.completed && <span className="text-caption text-mist-600">(not completed)</span>}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
