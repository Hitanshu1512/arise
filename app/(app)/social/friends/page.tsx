import Link from "next/link";
import { PageHeader } from "@/components/ui/page-header";
import { IconUsers } from "@/components/ui/icons";
import { Avatar } from "@/components/social/Avatar";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { listFriendsPage } from "@/services/socialService";
import { SocialTabs } from "@/components/social/SocialTabs";
import { FriendSearch } from "@/components/social/FriendSearch";
import { InviteLink } from "@/components/social/InviteLink";
import { IncomingRequestActions, CancelRequestButton, RemoveFriendButton } from "@/components/social/RequestActions";
import { EmptyState } from "@/components/shared/EmptyState";

export const dynamic = "force-dynamic";

export default async function FriendsPage() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return null;
  const { friends, incoming, outgoing } = await listFriendsPage(userId);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader icon={<IconUsers size={24} />} title="Friends" subtitle="Find people by username or send them your invite link." />
      <SocialTabs />

      {incoming.length > 0 && (
        <section className="flex flex-col gap-3 glass spotlight rounded-card !border-gold-500/40 shadow-[0_0_28px_-14px_rgba(232,176,75,0.55)] p-4" aria-labelledby="incoming">
          <h2 id="incoming" className="font-display text-xl text-mist-100">
            Requests for you
          </h2>
          <ul className="flex flex-col divide-y divide-white/[0.06]">
            {incoming.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-3 py-3">
                <span className="flex items-center gap-3 font-body text-body-md text-mist-100"><Avatar username={r.username} size={32} />{r.username}</span>
                <IncomingRequestActions id={r.id} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <section className="flex flex-col gap-3 glass spotlight rounded-card p-4">
          <h2 className="font-display text-xl text-mist-100">Add friends</h2>
          <FriendSearch />
          <div className="mt-2 flex flex-col gap-2 border-t border-white/[0.06] pt-4">
            <p className="font-body text-body-sm text-mist-400">
              Or share your invite link. Whoever opens it can send you a request; you still choose to accept.
            </p>
            <InviteLink endpoint="/api/social/invite" pathPrefix="/invite/" />
          </div>
        </section>

        <section className="flex flex-col gap-3 glass spotlight rounded-card p-4">
          <h2 className="font-display text-xl text-mist-100">Your friends ({friends.length})</h2>
          {friends.length === 0 ? (
            <EmptyState title="No friends yet" description="Friends see your level, rank and the activity you choose to share." />
          ) : (
            <ul className="flex flex-col divide-y divide-white/[0.06]" data-testid="friend-list">
              {friends.map((f) => (
                <li key={f.username} className="flex items-center justify-between gap-3 py-3">
                  <Link href={`/u/${encodeURIComponent(f.username)}`} className="flex items-center gap-3 hover:text-ion-500">
                    <Avatar username={f.username} level={f.level} size={36} />
                    <span className="flex flex-col">
                    <span className="font-body text-body-md text-mist-100">{f.username}</span>
                    <span className="font-body text-caption text-mist-400">
                      Level {f.level}
                      {f.title ? ` · ${f.title}` : ""}
                    </span>
                    </span>
                  </Link>
                  <RemoveFriendButton username={f.username} />
                </li>
              ))}
            </ul>
          )}
          {outgoing.length > 0 && (
            <div className="mt-2 border-t border-white/[0.06] pt-3">
              <p className="mb-1 font-body text-caption text-mist-400">Waiting for an answer</p>
              <ul className="flex flex-col">
                {outgoing.map((r) => (
                  <li key={r.id} className="flex items-center justify-between gap-3 py-2">
                    <span className="font-body text-body-sm text-mist-100">{r.username}</span>
                    <CancelRequestButton id={r.id} />
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
