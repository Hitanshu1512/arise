import { APP_NAME } from "@/lib/brand";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { getCharacterForUser } from "@/services/characterService";
import { findActiveSessionForUser } from "@/services/sessionService";
import { Sidebar } from "@/components/nav/Sidebar";
import { MobileNav } from "@/components/nav/MobileNav";
import { RankBadge } from "@/components/ascension/RankBadge";
import { ActiveSessionBanner } from "@/components/session/ActiveSessionBanner";
import { xpRequiredForLevel } from "@/config/progression";

// Shared layout for every authenticated route (dashboard, workouts,
// exercises, quests, profile). Fetches the character once here so both
// Sidebar and the mobile top bar's RankBadge stay in sync without each
// page re-fetching it independently.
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
  const activeSession = await findActiveSessionForUser(userId);

  return (
    <div className="flex min-h-screen">
      <Sidebar level={level} currentXP={currentXP} xpToNextLevel={xpToNextLevel} />
      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-void-700 bg-void-900 px-4 py-3 md:hidden">
          <span className="font-display text-display-md text-mist-100">{APP_NAME}</span>
          <RankBadge level={level} currentXP={currentXP} xpToNextLevel={xpToNextLevel} />
        </header>
        {activeSession && (
          <ActiveSessionBanner sessionId={activeSession.id} workoutName={activeSession.workoutName} />
        )}
        <main className="flex-1 p-4 pb-20 md:p-8 md:pb-8">{children}</main>
        <MobileNav />
      </div>
    </div>
  );
}
