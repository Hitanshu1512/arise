import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { listWorkoutsForUser } from "@/services/workoutService";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/EmptyState";

export default async function WorkoutsPage() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return null; // middleware already guards this route

  const workouts = await listWorkoutsForUser(userId);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-display-lg text-mist-100">Workouts</h1>
        <div className="flex gap-2">
          <Link href="/history">
            <Button variant="ghost" size="sm">
              History
            </Button>
          </Link>
          <Link href="/records">
            <Button variant="ghost" size="sm">
              Records
            </Button>
          </Link>
          <Link href="/workouts/library">
            <Button variant="secondary" size="sm">
              Starter Workouts
            </Button>
          </Link>
          <Link href="/workouts/new">
            <Button size="sm">+ New Workout</Button>
          </Link>
        </div>
      </div>

      {workouts.length === 0 ? (
        <EmptyState
          title="No workouts yet"
          description="Pick a starter workout, or build your own."
          action={
            <div className="flex gap-2">
              <Link href="/workouts/library">
                <Button size="sm">Browse starter workouts</Button>
              </Link>
              <Link href="/workouts/new">
                <Button variant="secondary" size="sm">
                  Build a workout
                </Button>
              </Link>
            </div>
          }
        />
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {workouts.map((workout) => (
            <li key={workout.id}>
              <Link
                href={`/workouts/${workout.id}`}
                className="block h-full rounded-card border border-void-700 bg-void-900 p-4 shadow-[inset_0_1px_0_0_rgba(241,243,248,0.08)] transition-colors hover:border-ion-500/40"
              >
                <p className="font-body text-body-md font-medium text-mist-100">{workout.name}</p>
                <p className="mt-1 font-body text-body-sm text-mist-400">
                  {workout.exercises.length} exercise{workout.exercises.length !== 1 ? "s" : ""} ·{" "}
                  {workout.exercises
                    .slice(0, 3)
                    .map((e) => e.exercise.name)
                    .join(", ")}
                  {workout.exercises.length > 3 ? "…" : ""}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
