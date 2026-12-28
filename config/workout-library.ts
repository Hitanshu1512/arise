// Starter workouts anyone can copy into their own list. Data only: exercises
// are referenced by their (unique) seeded names, so adding a template needs no
// schema change. Copying creates a normal workout the user owns and can edit.
export interface LibraryExercise {
  exercise: string; // Exercise.name
  sets: number;
  /** Omitted for "max effort" sets. */
  repsMin?: number;
  /** Omitted when the target is "at least repsMin". */
  repsMax?: number;
  /** Shown with the exercise and copied into the user's workout. */
  note?: string;
}

/** Which section of the Starter Workouts page a template sits in. */
export type LibraryGroup = "starter" | "single" | "double" | "targeted";

export interface LibraryWorkout {
  key: string;
  name: string;
  focus: string;
  description: string;
  group?: LibraryGroup; // defaults to "starter"
  exercises: LibraryExercise[];
}

export const LIBRARY_GROUPS: Array<{ key: LibraryGroup; title: string; subtitle: string }> = [
  { key: "starter", title: "Starter workouts", subtitle: "Short sessions to get going. Each has a grade from E (easiest) upward." },
  { key: "single", title: "Single Muscle Workout", subtitle: "A six-day gym split, one muscle group a day. Add the days you want; each becomes its own workout you can edit." },
  { key: "double", title: "Double Muscle Workout", subtitle: "A six-day split training two muscle groups a day, running the Monday–Wednesday cycle twice a week." },
  { key: "targeted", title: "Muscle-Targeted Workouts", subtitle: "Short sessions for one muscle — run one on its own or add it to the end of another day." },
];

// Builders for the weekly plans, so each line reads like the plan it came from.
const ex = (exercise: string, sets = 3, repsMin = 10, repsMax = 12, note?: string): LibraryExercise => ({ exercise, sets, repsMin, repsMax, ...(note ? { note } : {}) });
/** "3/6^": at least 6 reps — go further if you can. */
const atLeast = (exercise: string, sets: number, reps: number): LibraryExercise => ({ exercise, sets, repsMin: reps, note: `At least ${reps} reps — more if you can` });
/** Max-effort sets, no fixed rep target. */
const maxEffort = (exercise: string, sets: number, note: string): LibraryExercise => ({ exercise, sets, note });
const WARM_UP: LibraryExercise = { exercise: "Warm-Up", sets: 1, repsMin: 5, repsMax: 10, note: "Log minutes as reps" };
const STRETCH: LibraryExercise = { exercise: "Stretching", sets: 1, repsMin: 5, repsMax: 10, note: "Log minutes as reps" };
const day = (inner: LibraryExercise[]) => [WARM_UP, ...inner, STRETCH];

const SINGLE_MUSCLE: LibraryWorkout[] = [
  {
    key: "single-mon-back",
    name: "Mon · Back",
    focus: "Single muscle · Monday",
    description: "Back day: vertical pulls, the deadlift, then rows from every angle.",
    group: "single",
    exercises: day([ex("Pull-Up"), ex("Deadlift"), ex("Lat Pulldown"), ex("Seated Cable Row"), ex("One-Arm Dumbbell Row"), ex("T-Bar Row")]),
  },
  {
    key: "single-tue-chest",
    name: "Tue · Chest",
    focus: "Single muscle · Tuesday",
    description: "Chest day: flat and incline pressing, dips, flies, then high-rep push-ups.",
    group: "single",
    exercises: day([ex("Bench Press"), ex("Incline Dumbbell Press"), ex("Dips"), ex("Chest Fly"), ex("Machine Chest Press"), ex("Push-Up", 4, 20, 20)]),
  },
  {
    key: "single-wed-legs",
    name: "Wed · Legs",
    focus: "Single muscle · Wednesday",
    description: "Leg day: squats and lunges, then the leg machines and calves.",
    group: "single",
    exercises: day([ex("Barbell Back Squat"), ex("Lunge"), ex("Leg Press"), ex("Leg Extension"), ex("Leg Curl"), ex("Seated Calf Raise")]),
  },
  {
    key: "single-thu-shoulders",
    name: "Thu · Shoulders",
    focus: "Single muscle · Thursday",
    description: "Shoulder day: the military press, raises in three directions, shrugs and upright rows.",
    group: "single",
    exercises: day([
      ex("Overhead Press", 3, 10, 12, "Barbell military press"),
      ex("Dumbbell Front Raise"),
      ex("Lateral Raise"),
      ex("Reverse Fly"),
      ex("Barbell Shrug"),
      ex("Upright Row"),
    ]),
  },
  {
    key: "single-fri-arms",
    name: "Fri · Biceps, Triceps & Forearms",
    focus: "Single muscle · Friday",
    description: "Arm day: three curls for biceps, four extensions and pushdowns for triceps, then forearms.",
    group: "single",
    exercises: day([
      ex("Barbell Curl"),
      ex("Preacher Curl"),
      ex("Hammer Curl"),
      ex("Two-Arm Dumbbell Overhead Extension", 3, 10, 12, "Triceps start here"),
      ex("Cable Overhead Extension"),
      ex("Bar Pushdown"),
      ex("Rope Pushdown"),
      ex("Reverse-Grip Pushdown", 3, 10, 12, "Forearms start here"),
      ex("Wrist Curl"),
      ex("Reverse Wrist Curl"),
    ]),
  },
  {
    key: "single-sat-max-power",
    name: "Sat · Mixed Max Power",
    focus: "Single muscle · Saturday",
    description: "Max effort day: four big movements, each pushed as far as you safely can.",
    group: "single",
    exercises: day([
      maxEffort("Weighted Push-Up", 3, "Max effort"),
      maxEffort("Overhead Press", 3, "Max effort — or swap for Dumbbell Shoulder Press"),
      maxEffort("Barbell Back Squat", 3, "Max effort — or swap for Barbell Sumo Squat"),
      maxEffort("Pull-Up", 3, "Max reps"),
    ]),
  },
];

const legsAndShoulders = (key: string, name: string, focus: string): LibraryWorkout => ({
  key,
  name,
  focus,
  description: "Legs then shoulders: squats and lunges, the leg machines, then pressing and raises.",
  group: "double",
  exercises: day([
    atLeast("Barbell Back Squat", 3, 15),
    atLeast("Lunge", 3, 12),
    ex("Leg Press", 3, 15, 15),
    ex("Leg Extension", 3, 15, 15),
    ex("Leg Curl", 3, 15, 15),
    ex("Standing Calf Raise", 3, 15, 15),
    ex("Dumbbell Shoulder Press", 3, 15, 15),
    ex("Dumbbell Front Raise", 3, 15, 15),
    ex("Lateral Raise", 3, 15, 15),
  ]),
});

const DOUBLE_MUSCLE: LibraryWorkout[] = [
  {
    key: "double-mon-back-biceps",
    name: "Mon · Back & Biceps",
    focus: "Double muscle · Monday",
    description: "Back then biceps: pull-ups, pulldowns and rows, three curls, and hyperextensions to finish.",
    group: "double",
    exercises: day([
      atLeast("Pull-Up", 3, 6),
      ex("Lat Pulldown", 3, 15, 15),
      ex("Seated Cable Row", 3, 15, 15),
      ex("T-Bar Row", 3, 15, 15),
      atLeast("Dumbbell Biceps Curl", 3, 12),
      ex("Preacher Curl", 3, 15, 15),
      ex("Hammer Curl", 3, 15, 15),
      ex("Hyperextension", 3, 15, 15),
    ]),
  },
  {
    key: "double-tue-chest-triceps",
    name: "Tue · Chest & Triceps",
    focus: "Double muscle · Tuesday",
    description: "Chest then triceps: presses at three angles, flies, overhead extensions, pushdowns and max push-ups.",
    group: "double",
    exercises: day([
      ex("Incline Dumbbell Press", 3, 15, 15),
      ex("Flat Dumbbell Press", 3, 15, 15),
      ex("Decline Dumbbell Press", 3, 15, 15),
      ex("Chest Fly", 3, 15, 15),
      atLeast("One-Arm Dumbbell Overhead Extension", 3, 10),
      ex("Two-Arm Dumbbell Overhead Extension", 3, 15, 15),
      ex("Bar Pushdown", 3, 15, 15, "On the cable cross"),
      maxEffort("Push-Up", 1, "As many as you can"),
    ]),
  },
  legsAndShoulders("double-wed-legs-shoulders", "Wed · Legs & Shoulders", "Double muscle · Wednesday"),
  {
    key: "double-thu-back-biceps",
    name: "Thu · Back & Biceps (B)",
    focus: "Double muscle · Thursday",
    description: "Monday's muscles with different moves: deadlifts, pull-ups, V-grip pulldowns and wide rows, then EZ-bar and cable curls.",
    group: "double",
    exercises: day([
      ex("Deadlift", 3, 10, 12),
      atLeast("Pull-Up", 3, 5),
      ex("V-Grip Lat Pulldown", 3, 15, 15),
      ex("Wide-Grip Cable Row", 3, 15, 15),
      ex("Narrow-Grip EZ-Bar Curl", 3, 15, 15),
      ex("Wide-Grip EZ-Bar Curl", 3, 15, 15),
      ex("Hammer Curl", 3, 14, 16),
      ex("Cable Curl", 3, 15, 15, "Straight rod on the cable cross"),
    ]),
  },
  {
    key: "double-fri-chest-triceps",
    name: "Fri · Chest & Triceps (B)",
    focus: "Double muscle · Friday",
    description: "Tuesday's pressing again, then dips, reverse-grip pushdowns, skull crushers and rope work.",
    group: "double",
    exercises: day([
      ex("Incline Dumbbell Press", 3, 15, 15),
      ex("Flat Dumbbell Press", 3, 15, 15),
      ex("Decline Dumbbell Press", 3, 15, 15),
      ex("Chest Fly", 3, 15, 15),
      atLeast("Dips", 4, 5),
      ex("Reverse-Grip Pushdown", 3, 15, 15),
      ex("Skull Crusher", 3, 15, 15),
      ex("Rope Pushdown", 3, 15, 15, "Rope on the cable cross"),
    ]),
  },
  legsAndShoulders("double-sat-legs-shoulders", "Sat · Legs & Shoulders", "Double muscle · Saturday"),
];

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

// One muscle each. Exercise picks and rep ranges follow common strength
// coaching guidance (sources listed in the commit that added them).
const target = (key: string, name: string, focus: string, description: string, exercises: LibraryExercise[]): LibraryWorkout => ({
  key: `target-${key}`,
  name,
  focus,
  description,
  group: "targeted",
  exercises: day(exercises),
});

const MUSCLE_TARGETED: LibraryWorkout[] = [
  target("neck", "Neck", "Targeted · neck and traps", "Front, back and sides of the neck with light weight and high reps, then shrugs for the traps. Go slow and never jerk the head.", [
    ex("Neck Flexion", 3, 15, 20, "Light weight, slow reps"),
    ex("Neck Extension", 3, 15, 20, "Light weight, slow reps"),
    ex("Lateral Neck Flexion", 2, 15, 15, "Each side"),
    ex("Barbell Shrug", 3, 10, 12),
  ]),
  target("forearms", "Forearms & Grip", "Targeted · forearms", "Both sides of the forearm with wrist curls, the brachialis with reverse and hammer curls, then carries and hangs for grip.", [
    ex("Wrist Curl", 3, 12, 15),
    ex("Reverse Wrist Curl", 3, 12, 15),
    ex("Reverse Curl", 3, 10, 12),
    ex("Hammer Curl", 3, 10, 12),
    ex("Farmer's Carry", 3, 1, 1, "Walk 30–40 m per carry"),
    ex("Dead Hang", 3, 20, 60, "Seconds — hold as long as you can"),
  ]),
  target("upper-chest", "Upper Chest", "Targeted · upper chest", "Incline pressing at about 30°, then low-to-high flies and feet-up push-ups that follow the line of the upper chest fibres.", [
    ex("Incline Barbell Bench Press", 4, 6, 10, "Bench at about 30°"),
    ex("Incline Dumbbell Press", 3, 8, 12, "Bench at about 30°"),
    ex("Low-to-High Cable Fly", 3, 12, 15),
    maxEffort("Decline Push-Up", 2, "As many as you can"),
  ]),
  target("triceps", "Triceps", "Targeted · triceps", "A heavy close-grip press, an overhead extension for the long head, skull crushers, then pushdowns to finish.", [
    ex("Close-Grip Bench Press", 3, 6, 10),
    ex("Two-Arm Dumbbell Overhead Extension", 3, 10, 12, "Arms overhead stretch the long head"),
    ex("Skull Crusher", 3, 10, 12),
    ex("Rope Pushdown", 3, 12, 15),
  ]),
  target("biceps", "Biceps", "Targeted · biceps", "Incline curls stretch the upper biceps, preacher curls load the part near the elbow, then concentration and hammer curls.", [
    ex("Incline Dumbbell Curl", 3, 10, 12),
    ex("Preacher Curl", 3, 10, 12),
    ex("Concentration Curl", 3, 10, 12, "Each arm"),
    ex("Hammer Curl", 3, 10, 12),
  ]),
  target("abs", "Abs & Core", "Targeted · abs and core", "Leg raises, weighted cable crunches, ab-wheel rollouts and bicycle crunches for the obliques.", [
    ex("Hanging Leg Raise", 3, 10, 15, "Bend the knees until straight legs are possible"),
    ex("Cable Crunch", 3, 10, 15),
    ex("Ab Wheel Rollout", 3, 8, 12),
    ex("Bicycle Crunch", 3, 20, 20, "Each side counts as one"),
  ]),
  target("glutes", "Glutes", "Targeted · glutes", "Hip thrusts for the squeeze at the top, Romanian deadlifts and split squats for the stretch, abduction for the side glutes.", [
    ex("Barbell Hip Thrust", 4, 8, 12),
    ex("Romanian Deadlift", 3, 6, 10, "Slow on the way down"),
    ex("Bulgarian Split Squat", 3, 8, 12, "Each leg"),
    ex("Hip Abduction Machine", 3, 15, 20),
  ]),
  target("calves", "Calves", "Targeted · calves", "Straight-leg raises do most of the growing, so they come first; bent-knee raises then work the soleus underneath.", [
    ex("Standing Calf Raise", 4, 10, 12, "Pause 2 seconds at the bottom"),
    ex("Single-Leg Calf Raise", 2, 12, 15, "Each leg"),
    ex("Seated Calf Raise", 3, 15, 20),
  ]),
  target("delts", "Side & Rear Delts", "Targeted · shoulders", "Wider-looking shoulders: dumbbell and cable lateral raises for the sides, face pulls and reverse flies for the back.", [
    ex("Lateral Raise", 4, 12, 15),
    ex("Cable Lateral Raise", 3, 12, 15, "Each arm"),
    ex("Face Pull", 3, 12, 15),
    ex("Reverse Fly", 3, 12, 15),
  ]),
];

WORKOUT_LIBRARY.push(...SINGLE_MUSCLE, ...DOUBLE_MUSCLE, ...MUSCLE_TARGETED);

/** "3 × 10–12", "3 × 6+", "3 × max". */
export function repsLabel(e: Pick<LibraryExercise, "sets" | "repsMin" | "repsMax">): string {
  if (e.repsMin == null) return `${e.sets} × max`;
  if (e.repsMax == null) return `${e.sets} × ${e.repsMin}+`;
  return `${e.sets} × ${e.repsMin === e.repsMax ? e.repsMin : `${e.repsMin}–${e.repsMax}`}`;
}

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
