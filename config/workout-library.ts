// Starter workouts anyone can copy into their own list. Data only: exercises
// are referenced by their (unique) seeded names, so adding a template needs no
// schema change. Copying creates a normal workout the user owns and can edit.
export interface LibraryExercise {
  exercise: string; // Exercise.name
  sets: number;
  repsMin: number;
  repsMax: number;
}

export interface LibraryWorkout {
  key: string;
  name: string;
  focus: string;
  description: string;
  exercises: LibraryExercise[];
}

export const WORKOUT_LIBRARY: LibraryWorkout[] = [
  {
    key: "first-steps",
    name: "First Steps",
    focus: "Full body · beginner",
    description: "A gentle start: loosen up, get the heart going, then carry something heavy.",
    exercises: [
      { exercise: "Mobility Flow", sets: 1, repsMin: 5, repsMax: 10 },
      { exercise: "Jump Rope", sets: 3, repsMin: 30, repsMax: 60 },
      { exercise: "Farmer's Carry", sets: 3, repsMin: 1, repsMax: 1 },
    ],
  },
  {
    key: "recovery-flow",
    name: "Recovery Flow",
    focus: "Mobility · rest day",
    description: "Keep the streak alive on a rest day without tiring yourself out.",
    exercises: [{ exercise: "Mobility Flow", sets: 2, repsMin: 5, repsMax: 10 }],
  },
  {
    key: "push-day",
    name: "Push Day",
    focus: "Chest · shoulders",
    description: "The two big presses, done well.",
    exercises: [
      { exercise: "Bench Press", sets: 4, repsMin: 6, repsMax: 10 },
      { exercise: "Overhead Press", sets: 3, repsMin: 6, repsMax: 10 },
    ],
  },
  {
    key: "pull-day",
    name: "Pull Day",
    focus: "Back · grip",
    description: "Heavy pulls from the floor, then pull-ups and carries for grip.",
    exercises: [
      { exercise: "Deadlift", sets: 3, repsMin: 3, repsMax: 5 },
      { exercise: "Pull-Up", sets: 3, repsMin: 5, repsMax: 10 },
      { exercise: "Farmer's Carry", sets: 3, repsMin: 1, repsMax: 1 },
    ],
  },
  {
    key: "leg-day",
    name: "Leg Day",
    focus: "Legs · conditioning",
    description: "Squats for strength, jump rope to finish.",
    exercises: [
      { exercise: "Barbell Back Squat", sets: 4, repsMin: 5, repsMax: 8 },
      { exercise: "Jump Rope", sets: 3, repsMin: 30, repsMax: 60 },
    ],
  },
  {
    key: "full-body-basics",
    name: "Full Body Basics",
    focus: "Full body · strength",
    description: "Squat, press and pull in one session — three times a week covers everything.",
    exercises: [
      { exercise: "Barbell Back Squat", sets: 3, repsMin: 5, repsMax: 8 },
      { exercise: "Bench Press", sets: 3, repsMin: 5, repsMax: 8 },
      { exercise: "Pull-Up", sets: 3, repsMin: 5, repsMax: 10 },
    ],
  },
  {
    key: "engine-builder",
    name: "Engine Builder",
    focus: "Cardio · endurance",
    description: "Intervals on the rower, rope work, then an easy steady run.",
    exercises: [
      { exercise: "Rowing Intervals", sets: 5, repsMin: 1, repsMax: 1 },
      { exercise: "Jump Rope", sets: 3, repsMin: 30, repsMax: 60 },
      { exercise: "Running (Steady State)", sets: 1, repsMin: 20, repsMax: 30 },
    ],
  },
];

export function getLibraryWorkout(key: string): LibraryWorkout | undefined {
  return WORKOUT_LIBRARY.find((w) => w.key === key);
}

/** Grade letter from the average exercise difficulty (1–5), on the same E→A letters as ranks. */
export function gradeForDifficulty(averageDifficulty: number): "E" | "D" | "C" | "B" | "A" {
  if (averageDifficulty < 1.5) return "E";
  if (averageDifficulty < 2.5) return "D";
  if (averageDifficulty < 3.5) return "C";
  if (averageDifficulty < 4.5) return "B";
  return "A";
}
