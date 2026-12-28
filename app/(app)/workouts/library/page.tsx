import Link from "next/link";
import { listLibraryWorkouts } from "@/services/libraryService";
import { LibraryWorkoutCard } from "@/components/library/LibraryWorkoutCard";
import { LIBRARY_GROUPS } from "@/config/workout-library";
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
        subtitle="Pick one to add to your workouts. Each has a grade from E (easiest) upward, and you can edit it after adding."
        actions={
          <Link href="/workouts" className={buttonClass("ghost", "sm")}>
            ← My workouts
          </Link>
        }
      />
      <nav aria-label="Workout groups" className="glass -mt-2 flex gap-1 overflow-x-auto rounded-card p-1">
        {LIBRARY_GROUPS.map((g) => (
          <a key={g.key} href={`#${g.key}`} className="whitespace-nowrap rounded-button px-4 py-2 font-body text-body-sm text-mist-400 transition-colors hover:bg-white/[0.04] hover:text-mist-100">
            {g.title}
          </a>
        ))}
      </nav>
      {LIBRARY_GROUPS.map((group) => {
        const items = library.filter((w) => w.group === group.key);
        if (items.length === 0) return null;
        return (
          <section key={group.key} id={group.key} className="scroll-mt-24" data-testid={`library-group-${group.key}`}>
            <h2 className="font-display text-2xl text-mist-100">{group.title}</h2>
            <p className="mb-4 mt-1 max-w-[70ch] font-body text-body-sm text-mist-400">{group.subtitle}</p>
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((workout) => (
                <li key={workout.key}>
                  <LibraryWorkoutCard workout={workout} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
