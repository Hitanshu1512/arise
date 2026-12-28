import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { listWorkoutsForUser } from "@/services/workoutService";
import { buttonClass } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { IconClock, IconDumbbell, IconPlus, IconTrophy } from "@/components/ui/icons";
import { StartWorkoutButton } from "@/components/workout/StartWorkoutButton";
import { EmptyState } from "@/components/shared/EmptyState";

export default async function WorkoutsPage() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return null; // middleware already guards this route

  const workouts = await listWorkoutsForUser(userId);

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        icon={<IconDumbbell size={24} />}
        title="Workouts"
        subtitle="Your saved routines. Start one to log sets and earn XP."
        actions={
          <>
            <Link href="/history" className={buttonClass("ghost", "sm")}>
              <IconClock size={16} /> History
            </Link>
            <Link href="/records" className={buttonClass("ghost", "sm")}>
              <IconTrophy size={16} /> Records
            </Link>
            <Link href="/workouts/library" className={buttonClass("secondary", "sm")}>
              Starter workouts
            </Link>
            <Link href="/workouts/new" className={buttonClass("primary", "sm")}>
              <IconPlus size={16} /> New workout
            </Link>
          </>
        }
      />

      {workouts.length === 0 ? (
        <EmptyState
          title="No workouts yet"
          description="Pick a starter workout, or build your own."
          action={
            <div className="flex gap-2">
              <Link href="/workouts/library" className={buttonClass("primary", "sm")}>
                Browse starter workouts
              </Link>
              <Link href="/workouts/new" className={buttonClass("secondary", "sm")}>
                Build a workout
              </Link>
            </div>
          }
        />
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {workouts.map((workout) => (
            <li key={workout.id} className="glass spotlight group flex h-full flex-col gap-4 rounded-card p-5">
              <Link href={`/workouts/${workout.id}`} className="flex flex-1 flex-col gap-3">
                <span aria-hidden="true" className="flex h-11 w-11 items-center justify-center rounded-card bg-ion-500/10 text-ion-500 transition-colors group-hover:bg-ion-500/20">
                  <IconDumbbell size={22} />
                </span>
                <span>
                  <span className="block font-display text-lg text-mist-100 transition-colors group-hover:text-white">{workout.name}</span>
                  <span className="mt-1 block font-body text-body-sm text-mist-400">
                    {workout.exercises.length} exercise{workout.exercises.length !== 1 ? "s" : ""} ·{" "}
                    {workout.exercises
                      .slice(0, 3)
                      .map((e) => e.exercise.name)
                      .join(", ")}
                    {workout.exercises.length > 3 ? "…" : ""}
                  </span>
                </span>
              </Link>
              <StartWorkoutButton workoutId={workout.id} size="sm" />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
