import { WorkoutBuilder } from "@/components/workout/WorkoutBuilder";
import { PageHeader } from "@/components/ui/page-header";
import { IconPlus } from "@/components/ui/icons";

export default function NewWorkoutPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader icon={<IconPlus size={24} />} title="New workout" subtitle="Name it, add exercises and set targets if you like." />
      <WorkoutBuilder mode="create" />
    </div>
  );
}
