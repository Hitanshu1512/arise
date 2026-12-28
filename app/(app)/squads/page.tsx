import Link from "next/link";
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
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-display-lg text-mist-100">Squads</h1>
        <p className="max-w-[62ch] font-body text-body-sm text-mist-400">
          Small groups of up to {LIMITS.SQUAD_MEMBERS} with a shared feed and a weekly leaderboard. Members see the activity you
          share, even if you aren&apos;t friends.
        </p>
      </div>
      <SocialTabs />
      <section className="flex flex-col gap-3 rounded-card border border-void-700 bg-void-900 p-4">
        <h2 className="font-display text-display-md text-mist-100">Start a squad</h2>
        <CreateSquadForm />
      </section>
      {squads.length === 0 ? (
        <EmptyState title="You're not in a squad yet" description="Create one, or open a squad invite link from a friend." />
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2" data-testid="squad-list">
          {squads.map((s) => (
            <li key={s.id}>
              <Link href={`/squads/${s.id}`} className="flex items-center justify-between rounded-card border border-void-700 bg-void-900 p-4 hover:border-ion-500/60">
                <div>
                  <p className="font-display text-display-md text-mist-100">{s.name}</p>
                  <p className="font-body text-caption text-mist-400">
                    {s.memberCount} member{s.memberCount === 1 ? "" : "s"}
                    {s.role === "OWNER" ? " · you own this squad" : ""}
                  </p>
                </div>
                <span aria-hidden="true" className="text-mist-400">
                  ›
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
