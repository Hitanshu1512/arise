import Link from "next/link";
import { listLibraryWorkouts } from "@/services/libraryService";
import { LibraryWorkoutCard } from "@/components/library/LibraryWorkoutCard";
import { PageHeader } from "@/components/ui/page-header";
import { buttonClass } from "@/components/ui/button";
import { IconDumbbell } from "@/components/ui/icons";

// Rendered per request like the other signed-in pages (it reads the database).
export const dynamic = "force-dynamic";

// Starter workouts, graded E–A by average exercise difficulty. Adding one
// copies it into the user's own workouts, where it can be edited freely.
export default async function WorkoutLibraryPage() {
  const library = await listLibraryWorkouts();

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        icon={<IconDumbbell size={24} />}
        title="Starter Workouts"
        subtitle="Pick one to add to your workouts. Each has a grade from E (easiest) upward."
        actions={
          <Link href="/workouts" className={buttonClass("ghost", "sm")}>
            ← My workouts
          </Link>
        }
      />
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
