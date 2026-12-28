import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { enumToLabel, categoryBadgeVariant } from "@/lib/format";
import { DifficultyPips } from "./DifficultyPips";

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
    <Link href={`/exercises/${id}`} className="glass spotlight group flex h-full flex-col rounded-card p-4">
      <div className="mb-2 flex items-start justify-between gap-2">
        <p className="font-body text-body-md font-medium text-mist-100 transition-colors group-hover:text-white">{name}</p>
        <Badge variant={categoryBadgeVariant(category)}>{enumToLabel(category)}</Badge>
      </div>
      <p className="font-body text-body-sm text-mist-400">
        {enumToLabel(primaryMuscleGroup)} · {enumToLabel(equipment)}
      </p>
      <DifficultyPips difficulty={difficulty} className="mt-auto pt-4" />
    </Link>
  );
}
