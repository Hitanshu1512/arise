import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getUserProfileSummary } from "@/services/characterService";
import { ErrorMessage } from "@/components/shared/ErrorMessage";
import { AscensionRing } from "@/components/ascension/AscensionRing";
import { NextRankLine } from "@/components/ascension/NextRankLine";
import { InstallAppButton } from "@/components/profile/InstallAppButton";
import { StreakBadge } from "@/components/dashboard/StreakBadge";
import { xpRequiredForLevel } from "@/config/progression";
import { TimezoneSelect } from "@/components/profile/TimezoneSelect";
import { SharingSettings } from "@/components/profile/SharingSettings";
import { getSharingSettings } from "@/services/socialService";
import { SignOutButton } from "@/components/shared/SignOutButton";
import { formatDate, listTimeZones, DEFAULT_TIMEZONE, toLocalDateKey } from "@/lib/datetime";
import { currentStreak } from "@/services/progressionEngine";

// The account/character hub — where Dashboard is "what's happening now,"
// Profile is "who I am and where everything lives." Links out to every
// other system built across Phases 2-6 rather than duplicating their
// content here.
export default async function ProfilePage() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return null;

  const [user, sharing] = await Promise.all([getUserProfileSummary(userId), getSharingSettings(userId)]);

  if (!user?.characterProfile) {
    return <ErrorMessage message="No profile found for this account." />;
  }

  const character = user.characterProfile;
  const xpToNextLevel = xpRequiredForLevel(character.level);
  const timeZone = user.timezone || DEFAULT_TIMEZONE;
  const streakNow = currentStreak(character, toLocalDateKey(new Date(), timeZone));

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-display-lg text-mist-100">Profile</h1>
        <SignOutButton />
      </div>

      <section className="flex flex-col items-start gap-6 rounded-card border border-void-700 bg-void-900 p-6 md:flex-row md:items-center">
        <AscensionRing level={character.level} currentXP={character.currentXP} xpToNextLevel={xpToNextLevel} />
        <div className="flex flex-col gap-1">
          <p className="font-display text-display-md text-mist-100">{user.username}</p>
          <p className="font-body text-body-sm text-gold-500">{character.title}</p>
          <NextRankLine level={character.level} />
          <p className="font-body text-body-sm text-mist-400">{user.email}</p>
          <p className="font-body text-caption text-mist-600">
            Member since {formatDate(user.createdAt, timeZone, "monthYear")}
          </p>
          <div className="mt-2">
            <StreakBadge streakCount={streakNow} longestStreak={character.longestStreak} />
          </div>
          <div className="mt-2">
            <InstallAppButton />
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="rounded-card border border-void-700 bg-void-900 p-4">
          <p className="font-body text-caption uppercase tracking-wide text-mist-400">Level</p>
          <p className="mt-1 font-data text-data-md text-mist-100">{character.level}</p>
        </div>
        <div className="rounded-card border border-void-700 bg-void-900 p-4">
          <p className="font-body text-caption uppercase tracking-wide text-mist-400">Lifetime XP</p>
          <p className="mt-1 font-data text-data-md text-mist-100">{character.lifetimeXP.toLocaleString()}</p>
        </div>
        <div className="rounded-card border border-void-700 bg-void-900 p-4">
          <p className="font-body text-caption uppercase tracking-wide text-mist-400">Current Streak</p>
          <p className="mt-1 font-data text-data-md text-mist-100">{streakNow}</p>
        </div>
        <div className="rounded-card border border-void-700 bg-void-900 p-4">
          <p className="font-body text-caption uppercase tracking-wide text-mist-400">Longest Streak</p>
          <p className="mt-1 font-data text-data-md text-mist-100">{character.longestStreak}</p>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          { href: "/skills", label: "Skill Trees" },
          { href: "/records", label: "Personal Records" },
          { href: "/achievements", label: "Achievements" },
          { href: "/quests", label: "Quests" },
          { href: "/history", label: "Workout History" },
          { href: "/exercises", label: "Exercises" },
          { href: "/articles", label: "Articles" },
        ].map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="rounded-card border border-void-700 bg-void-900 p-4 text-center font-body text-body-sm font-medium text-mist-100 transition-colors hover:border-ion-500/40"
          >
            {link.label}
          </Link>
        ))}
      </section>
      <section className="rounded-card border border-void-700 bg-void-900 p-6">
        <TimezoneSelect current={timeZone} options={listTimeZones(timeZone)} />
      </section>
      <section id="sharing" className="scroll-mt-6 rounded-card border border-void-700 bg-void-900 p-6">
        <h2 className="mb-1 font-display text-display-md text-mist-100">What friends and squads can see</h2>
        <p className="mb-3 font-body text-body-sm text-mist-400">
          Your profile is visible to friends only. Each switch also applies to past activity.
        </p>
        <SharingSettings initial={sharing} />
      </section>
    </div>
  );
}
