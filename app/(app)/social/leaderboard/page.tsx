import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getFriendsLeaderboard } from "@/services/socialService";
import { getUserTimezone } from "@/services/characterService";
import { formatDate } from "@/lib/datetime";
import { SocialTabs } from "@/components/social/SocialTabs";
import { Leaderboard } from "@/components/social/Leaderboard";
import { PageHeader } from "@/components/ui/page-header";
import { IconTrophy } from "@/components/ui/icons";

export const dynamic = "force-dynamic";

export default async function LeaderboardPage() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return null;
  const timeZone = await getUserTimezone(userId);
  const board = await getFriendsLeaderboard(userId, new Date(), timeZone);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        icon={<IconTrophy size={24} />}
        title="This week's leaderboard"
        subtitle={
          <>
            XP earned by you and your friends since Monday ({formatDate(board.weekStart, timeZone)}). Resets every Monday. Friends who hide their XP
            aren&apos;t listed; you can hide yours in{" "}
            <Link href="/settings#sharing" className="text-ion-500 hover:underline">
              Settings
            </Link>
            .
          </>
        }
      />
      <SocialTabs />
      <Leaderboard rows={board.rows} />
    </div>
  );
}
