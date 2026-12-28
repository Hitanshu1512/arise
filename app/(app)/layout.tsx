import { APP_NAME } from "@/lib/brand";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { getCharacterForUser, getWeightUnit } from "@/services/characterService";
import { WeightUnitProvider } from "@/components/shared/WeightUnitProvider";
import { findActiveSessionForUser } from "@/services/sessionService";
import { Sidebar } from "@/components/nav/Sidebar";
import { MobileNav } from "@/components/nav/MobileNav";
import { BrandMark } from "@/components/nav/BrandMark";
import { RankBadge } from "@/components/ascension/RankBadge";
import { ActiveSessionBanner } from "@/components/session/ActiveSessionBanner";
import { IconSettings } from "@/components/ui/icons";
import { xpRequiredForLevel } from "@/config/progression";

// Shared layout for every authenticated route. Fetches the character once
// here so the sidebar and the phone header stay in sync without each page
// re-fetching it.
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;

  if (!userId) {
    redirect("/login");
  }

  const character = await getCharacterForUser(userId);
  const level = character?.level ?? 1;
  const currentXP = character?.currentXP ?? 0;
  const xpToNextLevel = xpRequiredForLevel(level);
  const [activeSession, weightUnit] = await Promise.all([findActiveSessionForUser(userId), getWeightUnit(userId)]);
  const username = session?.user?.name ?? "You";

  return (
    <div className="flex min-h-screen">
      <div aria-hidden="true" className="app-bg" />
      <Sidebar username={username} level={level} currentXP={currentXP} xpToNextLevel={xpToNextLevel} />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="glass sticky top-0 z-20 flex items-center justify-between rounded-none border-x-0 border-t-0 px-4 py-3 md:hidden">
          <Link href="/dashboard" className="flex items-center gap-2">
            <BrandMark size={26} />
            <span className="font-display text-xl tracking-wide text-mist-100">{APP_NAME}</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/settings" aria-label="Settings" className="rounded-button p-1.5 text-mist-400 hover:text-mist-100">
              <IconSettings size={20} />
            </Link>
            <Link href="/profile" aria-label="Your profile">
              <RankBadge level={level} currentXP={currentXP} xpToNextLevel={xpToNextLevel} />
            </Link>
          </div>
        </header>
        {activeSession && (
          <ActiveSessionBanner sessionId={activeSession.id} workoutName={activeSession.workoutName} />
        )}
        <main className="mx-auto w-full max-w-6xl flex-1 p-4 pb-24 md:p-8 md:pb-10">
          <WeightUnitProvider unit={weightUnit}>{children}</WeightUnitProvider>
        </main>
        <MobileNav />
      </div>
    </div>
  );
}
