import { WorkoutBuilder } from "@/components/workout/WorkoutBuilder";

export default function NewWorkoutPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-display-lg text-mist-100">New Workout</h1>
      <WorkoutBuilder mode="create" />
    </div>
  );
}
