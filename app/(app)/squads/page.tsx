import Link from "next/link";
import { PageHeader } from "@/components/ui/page-header";
import { IconArrowRight, IconShield } from "@/components/ui/icons";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { listMySquads, LIMITS } from "@/services/socialService";
import { SocialTabs } from "@/components/social/SocialTabs";
import { CreateSquadForm } from "@/components/squads/CreateSquadForm";
import { EmptyState } from "@/components/shared/EmptyState";

export const dynamic = "force-dynamic";

export default async function SquadsPage() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return null;
  const squads = await listMySquads(userId);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        icon={<IconShield size={24} />}
        title="Squads"
        subtitle={`Small groups of up to ${LIMITS.SQUAD_MEMBERS} with a shared feed and a weekly leaderboard. Members see the activity you share, even if you aren't friends.`}
      />
      <SocialTabs />
      <section className="flex flex-col gap-3 glass spotlight rounded-card p-4">
        <h2 className="font-display text-xl text-mist-100">Start a squad</h2>
        <CreateSquadForm />
      </section>
      {squads.length === 0 ? (
        <EmptyState title="You're not in a squad yet" description="Create one, or open a squad invite link from a friend." />
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2" data-testid="squad-list">
          {squads.map((s) => (
            <li key={s.id}>
              <Link href={`/squads/${s.id}`} className="glass spotlight group flex items-center gap-4 rounded-card p-4">
                <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-card bg-gradient-to-br from-ion-500/30 to-gold-500/20 font-display text-xl text-mist-100 shadow-[0_0_20px_-8px_rgba(124,92,255,0.9)]">
                  {s.name.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-xl text-mist-100">{s.name}</p>
                  <p className="font-body text-caption text-mist-400">
                    {s.memberCount} member{s.memberCount === 1 ? "" : "s"}
                    {s.role === "OWNER" ? " · you own this squad" : ""}
                  </p>
                </div>
                <span aria-hidden="true" className="text-mist-400 transition-transform group-hover:translate-x-0.5 group-hover:text-ion-500">
                  <IconArrowRight size={18} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
