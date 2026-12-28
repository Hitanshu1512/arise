import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getFriendsLeaderboard } from "@/services/socialService";
import { getUserTimezone } from "@/services/characterService";
import { formatDate } from "@/lib/datetime";
import { SocialTabs } from "@/components/social/SocialTabs";
import { Leaderboard } from "@/components/social/Leaderboard";

export const dynamic = "force-dynamic";

export default async function LeaderboardPage() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return null;
  const timeZone = await getUserTimezone(userId);
  const board = await getFriendsLeaderboard(userId, new Date(), timeZone);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-display-lg text-mist-100">This week&apos;s leaderboard</h1>
        <p className="font-body text-body-sm text-mist-400">
          XP earned by you and your friends since Monday ({formatDate(board.weekStart, timeZone)}). Resets every Monday.
          Friends who hide their XP aren&apos;t listed; you can hide yours on your{" "}
          <Link href="/profile#sharing" className="text-ion-500 hover:underline">
            profile
          </Link>
          .
        </p>
      </div>
      <SocialTabs />
      <Leaderboard rows={board.rows} />
    </div>
  );
}
