import { notFound } from "next/navigation";
import Link from "next/link";
import { PageHeader } from "@/components/ui/page-header";
import { IconShield } from "@/components/ui/icons";
import { Avatar } from "@/components/social/Avatar";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getSquad, LIMITS } from "@/services/socialService";
import { getUserTimezone } from "@/services/characterService";
import { SocialTabs } from "@/components/social/SocialTabs";
import { FeedList } from "@/components/social/FeedList";
import { Leaderboard } from "@/components/social/Leaderboard";
import { InviteLink } from "@/components/social/InviteLink";
import { LeaveOrDeleteSquad, RemoveMemberButton } from "@/components/squads/SquadActions";

export const dynamic = "force-dynamic";

export default async function SquadPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return null;
  const timeZone = await getUserTimezone(userId);
  const squad = await getSquad(userId, params.id, new Date(), timeZone);
  if (!squad) notFound(); // not a member (or no such squad): don't reveal which
  const isOwner = squad.myRole === "OWNER";

  return (
    <div className="flex flex-col gap-6">
      <Link href="/squads" className="font-body text-body-sm text-mist-400 hover:text-mist-100">
        ← Squads
      </Link>
      <PageHeader icon={<IconShield size={24} />} title={squad.name} subtitle={`${squad.members.length} of ${LIMITS.SQUAD_MEMBERS} members`} />
      <SocialTabs />

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className="flex flex-col gap-3">
          <h2 className="font-display text-xl text-mist-100">Squad feed</h2>
          <FeedList items={JSON.parse(JSON.stringify(squad.feed))} emptyTitle="Quiet so far" emptyDescription="Shared workouts, PRs and level-ups from members show up here." />
        </section>
        <div className="flex flex-col gap-6">
          <section className="flex flex-col gap-3">
            <h2 className="font-display text-xl text-mist-100">This week</h2>
            <Leaderboard rows={squad.board.rows} linkProfiles={false} />
          </section>
          <section className="flex flex-col gap-3 glass spotlight rounded-card p-4">
            <h2 className="font-display text-xl text-mist-100">Invite people</h2>
            <p className="font-body text-body-sm text-mist-400">Anyone with this link can join while there&apos;s room.</p>
            <InviteLink endpoint={`/api/squads/${squad.id}/invite`} pathPrefix="/squads/join/" initialCode={squad.inviteCode} canReset={isOwner} />
          </section>
          <section className="flex flex-col gap-3 glass spotlight rounded-card p-4">
            <h2 className="font-display text-xl text-mist-100">Members</h2>
            <ul className="flex flex-col divide-y divide-white/[0.06]" data-testid="squad-members">
              {squad.members.map((m) => (
                <li key={m.username} className="flex items-center justify-between gap-3 py-2">
                  <span className="flex items-center gap-3 font-body text-body-md text-mist-100">
                    <Avatar username={m.username} size={30} />
                    {m.username}
                    {m.isMe ? " (you)" : ""}
                    {m.role === "OWNER" && <span className="ml-2 font-body text-caption text-gold-500">owner</span>}
                  </span>
                  {isOwner && !m.isMe && <RemoveMemberButton squadId={squad.id} username={m.username} />}
                </li>
              ))}
            </ul>
            <LeaveOrDeleteSquad squadId={squad.id} isOwner={isOwner} memberCount={squad.members.length} />
          </section>
        </div>
      </div>
    </div>
  );
}
