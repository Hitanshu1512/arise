import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { enumToLabel, categoryBadgeVariant } from "@/lib/format";

interface ExerciseCardProps {
  id: string;
  name: string;
  category: string;
  primaryMuscleGroup: string;
  equipment: string;
  difficulty: number;
}

export function ExerciseCard({ id, name, category, primaryMuscleGroup, equipment, difficulty }: ExerciseCardProps) {
  return (
    <Link href={`/exercises/${id}`}>
      <div className="h-full rounded-card border border-void-700 bg-void-900 p-4 shadow-[inset_0_1px_0_0_rgba(241,243,248,0.08)] transition-colors hover:border-ion-500/40">
        <div className="mb-2 flex items-start justify-between gap-2">
          <p className="font-body text-body-md font-medium text-mist-100">{name}</p>
          <Badge variant={categoryBadgeVariant(category)}>{enumToLabel(category)}</Badge>
        </div>
        <p className="font-body text-body-sm text-mist-400">
          {enumToLabel(primaryMuscleGroup)} · {enumToLabel(equipment)}
        </p>
        <div className="mt-3 flex gap-1">
          {Array.from({ length: 5 }).map((_, i) => (
            <span key={i} className={`h-1 flex-1 rounded-full ${i < difficulty ? "bg-ion-500" : "bg-void-700"}`} />
          ))}
        </div>
      </div>
    </Link>
  );
}
