import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { getSquadByInvite, LIMITS } from "@/services/socialService";
import { JoinSquadButton } from "@/components/squads/SquadActions";

export const dynamic = "force-dynamic";

// Opening a squad link never joins by itself: it shows what you're joining
// and what members will see, and you press Join.
export default async function JoinSquadPage({ params }: { params: { code: string } }) {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return null;
  const squad = await getSquadByInvite(params.code);
  if (!squad) {
    return (
      <div className="glass mx-auto mt-6 flex max-w-md flex-col gap-3 rounded-[20px] p-8 text-center">
        <h1 className="text-sheen font-display text-display-lg font-semibold">Link not valid</h1>
        <p className="font-body text-body-md text-mist-400">This squad invite has expired or was replaced. Ask for a new link.</p>
        <Link href="/squads" className="text-ion-500 hover:underline">
          Go to Squads
        </Link>
      </div>
    );
  }
  const member = await db.squadMember.findUnique({ where: { squadId_userId: { squadId: squad.id, userId } } });
  if (member) redirect(`/squads/${squad.id}`);
  const full = squad._count.members >= LIMITS.SQUAD_MEMBERS;

  return (
    <div className="glass mx-auto mt-6 flex max-w-md flex-col gap-5 rounded-[20px] p-8">
      <p className="font-body text-body-sm text-mist-400">You&apos;ve been invited to join</p>
      <h1 className="text-sheen font-display text-display-lg font-semibold">{squad.name}</h1>
      <p className="font-body text-body-md text-mist-400">
        {squad._count.members} member{squad._count.members === 1 ? "" : "s"}. Members see the activity you choose to share
        (workouts, records, level-ups, achievements) and your weekly XP — even if you aren&apos;t friends. You can change what
        you share in Settings, or leave at any time.
      </p>
      {full ? <p className="font-body text-body-md text-crimson-500">This squad is full.</p> : <JoinSquadButton code={params.code} />}
    </div>
  );
}
