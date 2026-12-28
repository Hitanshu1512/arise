import { Suspense } from "react";
import { listExercises } from "@/services/exerciseService";
import { listExercisesQuerySchema } from "@/lib/validation/exercise";
import { ExerciseFilterBar } from "@/components/exercise/ExerciseFilterBar";
import { ExerciseGrid } from "@/components/exercise/ExerciseGrid";
import { PageHeader } from "@/components/ui/page-header";
import { IconList } from "@/components/ui/icons";

interface ExercisesPageProps {
  searchParams: { [key: string]: string | string[] | undefined };
}

// Server component — filters live in the URL and are read here directly,
// so this calls the service straight (no client-side fetch to /api/exercises
// needed for the page itself; that route still exists for any future
// client-driven use, e.g. the workout builder in Phase 3).
export default async function ExercisesPage({ searchParams }: ExercisesPageProps) {
  const parsed = listExercisesQuerySchema.safeParse({
    category: searchParams.category,
    muscleGroup: searchParams.muscleGroup,
    equipment: searchParams.equipment,
    difficulty: searchParams.difficulty,
    search: searchParams.search,
  });

  // Invalid/stray query params (e.g. a hand-edited URL) fall back to an
  // unfiltered list rather than erroring the page.
  const query = parsed.success ? parsed.data : {};
  const exercises = await listExercises(query);
  const filtersActive = Object.values(query).some(Boolean);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader icon={<IconList size={24} />} title="Exercises" subtitle={`${exercises.length} exercise${exercises.length === 1 ? "" : "s"}${filtersActive ? " match your filters" : " in the library"}. Each one feeds your stats differently.`} />
      <Suspense fallback={<div className="glass h-28 w-full rounded-card" />}>
        <ExerciseFilterBar />
      </Suspense>
      <ExerciseGrid exercises={exercises} filtersActive={filtersActive} />
    </div>
  );
}
