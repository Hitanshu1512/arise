import Link from "next/link";
import { listLibraryWorkouts } from "@/services/libraryService";
import { LibraryWorkoutCard } from "@/components/library/LibraryWorkoutCard";

// Rendered per request like the other signed-in pages (it reads the database).
export const dynamic = "force-dynamic";

// Starter workouts, graded E–A by average exercise difficulty. Adding one
// copies it into the user's own workouts, where it can be edited freely.
export default async function WorkoutLibraryPage() {
  const library = await listLibraryWorkouts();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <Link href="/workouts" className="font-body text-body-sm text-mist-400 hover:text-mist-100">
          ← My workouts
        </Link>
        <h1 className="font-display text-display-lg text-mist-100">Starter Workouts</h1>
        <p className="font-body text-body-sm text-mist-400">
          Pick one to add to your workouts. The letter is its grade: E is easiest.
        </p>
      </div>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {library.map((workout) => (
          <li key={workout.key}>
            <LibraryWorkoutCard workout={workout} />
          </li>
        ))}
      </ul>
    </div>
  );
}
