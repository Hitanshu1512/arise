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
import { formatDate, DEFAULT_TIMEZONE, toLocalDateKey } from "@/lib/datetime";
import { getRankForLevel } from "@/components/ascension/rank";
import { buttonClass } from "@/components/ui/button";
import { IconBolt, IconBook, IconClock, IconFlame, IconList, IconSettings, IconShield, IconTarget, IconTree, IconTrophy } from "@/components/ui/icons";
import { currentStreak } from "@/services/progressionEngine";

// The account/character hub — where Dashboard is "what's happening now,"
// Profile is "who I am and where everything lives." Links out to every
// other system built across Phases 2-6 rather than duplicating their
// content here.
export default async function ProfilePage() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return null;

  const user = await getUserProfileSummary(userId);

  if (!user?.characterProfile) {
    return <ErrorMessage message="No profile found for this account." />;
  }

  const character = user.characterProfile;
  const xpToNextLevel = xpRequiredForLevel(character.level);
  const timeZone = user.timezone || DEFAULT_TIMEZONE;
  const streakNow = currentStreak(character, toLocalDateKey(new Date(), timeZone));

  const rank = getRankForLevel(character.level);
  const tiles = [
    { label: "Level", value: character.level, icon: <IconBolt size={18} />, color: "#E8B04B" },
    { label: "Lifetime XP", value: character.lifetimeXP.toLocaleString(), icon: <IconTrophy size={18} />, color: "#7C5CFF" },
    { label: "Current streak", value: streakNow, icon: <IconFlame size={18} />, color: "#FB3D71" },
    { label: "Longest streak", value: character.longestStreak, icon: <IconFlame size={18} />, color: "#38BDF8" },
  ];
  const links = [
    { href: "/skills", label: "Skill Trees", note: "Spend skill points", icon: <IconTree size={20} /> },
    { href: "/records", label: "Personal Records", note: "Your best lifts", icon: <IconTrophy size={20} /> },
    { href: "/achievements", label: "Achievements", note: "Unlocked and secret", icon: <IconShield size={20} /> },
    { href: "/quests", label: "Quests", note: "Daily and weekly", icon: <IconTarget size={20} /> },
    { href: "/history", label: "Workout History", note: "Every finished workout", icon: <IconClock size={20} /> },
    { href: "/exercises", label: "Exercises", note: "The full library", icon: <IconList size={20} /> },
    { href: "/articles", label: "Articles", note: "Short training guides", icon: <IconBook size={20} /> },
    { href: "/settings", label: "Settings", note: "Units, motion, sharing", icon: <IconSettings size={20} /> },
  ];

  return (
    <div className="flex flex-col gap-8">
      <section className="glass relative overflow-hidden rounded-[20px]">
        <div aria-hidden="true" className="h-28 md:h-36" style={{ background: `radial-gradient(80% 140% at 20% 0%, ${rank.color}55, transparent 70%), radial-gradient(60% 120% at 90% 10%, rgba(124,92,255,0.35), transparent 70%)` }} />
        <div className="relative -mt-16 flex flex-col gap-6 px-6 pb-6 md:-mt-20 md:flex-row md:items-end md:px-8 md:pb-8">
          <div data-tilt className="relative shrink-0 self-start rounded-full bg-void-950/80 p-2 shadow-[0_0_40px_-10px_rgba(0,0,0,0.9)]">
            <div aria-hidden="true" className="absolute inset-4 rounded-full blur-2xl" style={{ background: `${rank.color}55` }} />
            <div className="relative">
              <AscensionRing level={character.level} currentXP={character.currentXP} xpToNextLevel={xpToNextLevel} size={148} />
            </div>
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-sheen font-display text-[2rem] font-semibold leading-tight md:text-display-lg">{user.username}</h1>
              <span className="rounded-full border px-2.5 py-0.5 font-data text-caption" style={{ color: rank.color, borderColor: `${rank.color}66`, background: `${rank.color}14` }}>
                {rank.name}
              </span>
            </div>
            <p className="font-body text-body-md text-gold-500">{character.title}</p>
            <NextRankLine level={character.level} />
            <p className="font-body text-caption text-mist-600">
              {user.email} · Member since {formatDate(user.createdAt, timeZone, "monthYear")}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <StreakBadge streakCount={streakNow} longestStreak={character.longestStreak} />
              <InstallAppButton />
            </div>
          </div>
          <Link href="/settings" className={buttonClass("secondary", "sm") + " self-start md:self-end"}>
            <IconSettings size={16} /> Settings
          </Link>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {tiles.map((t) => (
          <div key={t.label} className="glass spotlight relative overflow-hidden rounded-card p-4">
            <div aria-hidden="true" className="absolute -right-8 -top-8 h-24 w-24 rounded-full opacity-25 blur-2xl" style={{ background: t.color }} />
            <p className="relative flex items-center gap-2 font-body text-sm font-medium text-mist-400">
              <span style={{ color: t.color }}>{t.icon}</span>
              {t.label}
            </p>
            <p className="relative mt-2 font-data text-data-lg text-mist-100">{t.value}</p>
          </div>
        ))}
      </section>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {links.map((link) => (
          <Link key={link.href} href={link.href} className="glass spotlight group flex flex-col gap-3 rounded-card p-4">
            <span className="flex h-10 w-10 items-center justify-center rounded-button bg-ion-500/10 text-ion-500 transition-colors group-hover:bg-ion-500/20">
              {link.icon}
            </span>
            <span>
              <span className="block font-body text-body-md font-medium text-mist-100">{link.label}</span>
              <span className="block font-body text-caption text-mist-400">{link.note}</span>
            </span>
          </Link>
        ))}
      </section>
    </div>
  );
}
