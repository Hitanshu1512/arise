import Link from "next/link";
import { statColor } from "@/config/stat-colors";
import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getFriendProfile } from "@/services/socialService";
import { currentStreak } from "@/services/progressionEngine";
import { toLocalDateKey } from "@/lib/datetime";
import { calculateLevelProgress } from "@/config/progression";
import { AscensionRing } from "@/components/ascension/AscensionRing";
import { FeedList } from "@/components/social/FeedList";
import { AddFriendButton } from "@/components/social/AddFriendButton";
import { RemoveFriendButton } from "@/components/social/RequestActions";

export const dynamic = "force-dynamic";

// A friend's profile. Anyone else only sees the username and a way to connect.
export default async function UserProfilePage({ params }: { params: { username: string } }) {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return null;
  const username = decodeURIComponent(params.username);
  const profile = await getFriendProfile(userId, username);
  if (!profile.found) notFound();

  if (!profile.visible) {
    const state = profile.relationship.state;
    return (
      <div className="glass mx-auto mt-6 flex max-w-md flex-col gap-4 rounded-[20px] p-8">
        <h1 className="text-sheen font-display text-display-lg font-semibold">{profile.username}</h1>
        <p className="font-body text-body-md text-mist-400">Profiles are visible to friends only.</p>
        {state === "request_sent" ? (
          <p className="font-body text-body-md text-mist-100">Friend request sent.</p>
        ) : (
          <AddFriendButton username={profile.username} label={state === "request_received" ? "Accept their request" : "Send friend request"} />
        )}
      </div>
    );
  }

  const c = profile.character;
  const ring = c ? calculateLevelProgress(c.lifetimeXP) : null;
  const streak = c ? currentStreak(c, toLocalDateKey(new Date(), profile.timezone)) : 0;
  return (
    <div className="flex flex-col gap-6">
      <Link href="/social/friends" className="font-body text-body-sm text-mist-400 hover:text-mist-100">
        ← Friends
      </Link>
      <section className="glass flex flex-col items-center gap-6 rounded-[20px] p-6 sm:flex-row md:p-8">
        {ring && <AscensionRing level={ring.level} currentXP={ring.currentXP} xpToNextLevel={ring.xpToNextLevel} size={140} showLabel />}
        <div className="flex flex-1 flex-col gap-1 text-center sm:text-left">
          <h1 className="text-sheen font-display text-display-lg font-semibold">{profile.username}</h1>
          {c && <p className="font-body text-body-sm text-gold-500">{c.title}</p>}
          <p className="font-body text-body-sm text-mist-400">
            {streak > 0 ? `🔥 ${streak} day streak` : "No active streak"} · best {c?.longestStreak ?? 0}
          </p>
          {c && (
            <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {c.stats.map((s) => (
                <div key={s.stat.key} className="rounded-button border border-white/[0.06] bg-void-950/40 px-3 py-2">
                  <dt className="font-body text-caption text-mist-400">{s.stat.name}</dt>
                  <dd className="font-data text-data-md" style={{ color: statColor(s.stat.name) }}>
                    {s.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>
        {profile.relationship.state === "friends" && <RemoveFriendButton username={profile.username} />}
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="font-display text-xl text-mist-100">Recent activity</h2>
        <FeedList items={JSON.parse(JSON.stringify(profile.events))} emptyTitle="Nothing shared yet" />
      </section>
    </div>
  );
}
