import type { Equipment, ExerciseCategory, MuscleGroup } from "@prisma/client";

// Gym exercises added for the weekly split plans (Single Muscle and Double
// Muscle starter workouts). Seeded alongside the original exercises; names are
// unique, so re-running the seed never duplicates them.
type Row = {
  name: string;
  category: ExerciseCategory;
  primaryMuscleGroup: MuscleGroup;
  equipment: Equipment;
  difficulty: number;
  description: string;
  statWeights: Record<string, number>;
};

const lift = (strength: number) => ({ strength, vitality: Math.round((1 - strength) * 100) / 100 });
const accessory = { strength: 0.6, endurance: 0.2, vitality: 0.2 };

export const GYM_EXERCISES: Row[] = [
  // Warm-up and cool-down
  { name: "Warm-Up", category: "MOBILITY", primaryMuscleGroup: "FULL_BODY", equipment: "NONE", difficulty: 1, description: "A few minutes of easy cardio and joint circles to raise your heart rate before lifting. Log the minutes as reps.", statWeights: { vitality: 0.6, agility: 0.4 } },
  { name: "Stretching", category: "MOBILITY", primaryMuscleGroup: "FULL_BODY", equipment: "NONE", difficulty: 1, description: "Slow stretches for the muscles you just trained, held for 20–30 seconds each. Log the minutes as reps.", statWeights: { vitality: 0.7, agility: 0.3 } },

  // Back
  { name: "Lat Pulldown", category: "STRENGTH", primaryMuscleGroup: "BACK", equipment: "CABLE", difficulty: 2, description: "Pull a wide bar down to your upper chest, elbows driving toward your ribs, then let it rise under control.", statWeights: lift(0.7) },
  { name: "V-Grip Lat Pulldown", category: "STRENGTH", primaryMuscleGroup: "BACK", equipment: "CABLE", difficulty: 2, description: "A lat pulldown with a close V handle — pull to the upper chest and squeeze the shoulder blades together.", statWeights: lift(0.7) },
  { name: "Seated Cable Row", category: "STRENGTH", primaryMuscleGroup: "BACK", equipment: "CABLE", difficulty: 2, description: "Sit tall and pull the handle to your stomach, shoulders back, then reach forward slowly.", statWeights: lift(0.7) },
  { name: "Wide-Grip Cable Row", category: "STRENGTH", primaryMuscleGroup: "BACK", equipment: "CABLE", difficulty: 2, description: "A seated row with a wide bar, pulling to the lower chest to work the upper back.", statWeights: lift(0.7) },
  { name: "One-Arm Dumbbell Row", category: "STRENGTH", primaryMuscleGroup: "BACK", equipment: "DUMBBELL", difficulty: 2, description: "One hand and knee on a bench, row the dumbbell to your hip and lower it with control. Do both sides.", statWeights: lift(0.7) },
  { name: "T-Bar Row", category: "STRENGTH", primaryMuscleGroup: "BACK", equipment: "BARBELL", difficulty: 3, description: "Hinge forward with a flat back and row the loaded bar to your chest.", statWeights: lift(0.75) },
  { name: "Hyperextension", category: "STRENGTH", primaryMuscleGroup: "BACK", equipment: "BODYWEIGHT", difficulty: 2, description: "On a hyperextension bench, lower your upper body and raise it back to a straight line using the lower back and glutes.", statWeights: { strength: 0.5, vitality: 0.5 } },

  // Chest
  { name: "Incline Dumbbell Press", category: "STRENGTH", primaryMuscleGroup: "CHEST", equipment: "DUMBBELL", difficulty: 3, description: "On an incline bench, press the dumbbells up over your upper chest and lower them slowly.", statWeights: lift(0.75) },
  { name: "Flat Dumbbell Press", category: "STRENGTH", primaryMuscleGroup: "CHEST", equipment: "DUMBBELL", difficulty: 3, description: "On a flat bench, press the dumbbells up over your chest and lower them to chest level.", statWeights: lift(0.75) },
  { name: "Decline Dumbbell Press", category: "STRENGTH", primaryMuscleGroup: "CHEST", equipment: "DUMBBELL", difficulty: 3, description: "On a decline bench, press the dumbbells over your lower chest with control.", statWeights: lift(0.75) },
  { name: "Chest Fly", category: "STRENGTH", primaryMuscleGroup: "CHEST", equipment: "DUMBBELL", difficulty: 2, description: "Arms slightly bent, open the dumbbells wide until you feel a stretch, then bring them together over your chest.", statWeights: accessory },
  { name: "Machine Chest Press", category: "STRENGTH", primaryMuscleGroup: "CHEST", equipment: "MACHINE", difficulty: 2, description: "Press the handles forward to full extension and return slowly, back flat on the pad.", statWeights: lift(0.7) },
  { name: "Dips", category: "STRENGTH", primaryMuscleGroup: "CHEST", equipment: "BODYWEIGHT", difficulty: 3, description: "On parallel bars, lower until your shoulders are just below your elbows, then press back up. Lean forward for chest.", statWeights: { strength: 0.6, agility: 0.2, vitality: 0.2 } },
  { name: "Push-Up", category: "STRENGTH", primaryMuscleGroup: "CHEST", equipment: "BODYWEIGHT", difficulty: 2, description: "Body in a straight line, lower your chest to the floor and push back up.", statWeights: { strength: 0.5, endurance: 0.3, vitality: 0.2 } },
  { name: "Weighted Push-Up", category: "STRENGTH", primaryMuscleGroup: "CHEST", equipment: "BODYWEIGHT", difficulty: 3, description: "A push-up with a plate on your upper back or a vest. Log the added weight.", statWeights: { strength: 0.7, endurance: 0.1, vitality: 0.2 } },

  // Legs
  { name: "Lunge", category: "STRENGTH", primaryMuscleGroup: "QUADS", equipment: "DUMBBELL", difficulty: 2, description: "Step forward and lower until both knees are bent about 90°, then push back up. Alternate legs.", statWeights: { strength: 0.5, agility: 0.3, vitality: 0.2 } },
  { name: "Leg Press", category: "STRENGTH", primaryMuscleGroup: "QUADS", equipment: "MACHINE", difficulty: 2, description: "Lower the sled until your knees reach about 90°, then press it away without locking the knees.", statWeights: lift(0.7) },
  { name: "Leg Extension", category: "STRENGTH", primaryMuscleGroup: "QUADS", equipment: "MACHINE", difficulty: 1, description: "Straighten your knees against the pad, pause at the top, and lower slowly.", statWeights: accessory },
  { name: "Leg Curl", category: "STRENGTH", primaryMuscleGroup: "HAMSTRINGS", equipment: "MACHINE", difficulty: 1, description: "Curl the pad toward you by bending the knees, then return under control.", statWeights: accessory },
  { name: "Seated Calf Raise", category: "STRENGTH", primaryMuscleGroup: "CALVES", equipment: "MACHINE", difficulty: 1, description: "Seated with the pad on your thighs, raise your heels as high as you can and lower fully.", statWeights: { strength: 0.5, endurance: 0.3, vitality: 0.2 } },
  { name: "Standing Calf Raise", category: "STRENGTH", primaryMuscleGroup: "CALVES", equipment: "MACHINE", difficulty: 1, description: "Standing on the edge of a step or machine, rise onto your toes and lower your heels below the step.", statWeights: { strength: 0.5, endurance: 0.3, vitality: 0.2 } },
  { name: "Barbell Sumo Squat", category: "STRENGTH", primaryMuscleGroup: "GLUTES", equipment: "BARBELL", difficulty: 3, description: "A squat with a wide stance and toes turned out, sitting down between the heels.", statWeights: lift(0.7) },

  // Shoulders
  { name: "Dumbbell Shoulder Press", category: "STRENGTH", primaryMuscleGroup: "SHOULDERS", equipment: "DUMBBELL", difficulty: 2, description: "Seated or standing, press the dumbbells from shoulder height to overhead and lower slowly.", statWeights: lift(0.7) },
  { name: "Dumbbell Front Raise", category: "STRENGTH", primaryMuscleGroup: "SHOULDERS", equipment: "DUMBBELL", difficulty: 1, description: "Raise the dumbbells in front of you to shoulder height, arms almost straight, then lower.", statWeights: accessory },
  { name: "Lateral Raise", category: "STRENGTH", primaryMuscleGroup: "SHOULDERS", equipment: "DUMBBELL", difficulty: 2, description: "Raise the dumbbells out to the sides to shoulder height, leading with the elbows.", statWeights: accessory },
  { name: "Reverse Fly", category: "STRENGTH", primaryMuscleGroup: "SHOULDERS", equipment: "DUMBBELL", difficulty: 2, description: "Bent forward, open the dumbbells out to the sides to work the rear shoulders and upper back.", statWeights: accessory },
  { name: "Barbell Shrug", category: "STRENGTH", primaryMuscleGroup: "SHOULDERS", equipment: "BARBELL", difficulty: 2, description: "Holding a barbell at arm's length, lift your shoulders straight up toward your ears and lower.", statWeights: lift(0.7) },
  { name: "Upright Row", category: "STRENGTH", primaryMuscleGroup: "SHOULDERS", equipment: "BARBELL", difficulty: 2, description: "Pull the bar up along your body to chest height, elbows leading, then lower.", statWeights: lift(0.7) },

  // Biceps
  { name: "Barbell Curl", category: "STRENGTH", primaryMuscleGroup: "BICEPS", equipment: "BARBELL", difficulty: 2, description: "Elbows at your sides, curl the bar to your shoulders and lower it slowly.", statWeights: accessory },
  { name: "Dumbbell Biceps Curl", category: "STRENGTH", primaryMuscleGroup: "BICEPS", equipment: "DUMBBELL", difficulty: 1, description: "Curl the dumbbells up with palms facing forward, keeping your elbows still.", statWeights: accessory },
  { name: "Preacher Curl", category: "STRENGTH", primaryMuscleGroup: "BICEPS", equipment: "BARBELL", difficulty: 2, description: "Arms resting on a preacher bench, curl the bar up and lower it all the way.", statWeights: accessory },
  { name: "Hammer Curl", category: "STRENGTH", primaryMuscleGroup: "BICEPS", equipment: "DUMBBELL", difficulty: 1, description: "Curl the dumbbells with palms facing each other — works the biceps and forearms.", statWeights: accessory },
  { name: "Narrow-Grip EZ-Bar Curl", category: "STRENGTH", primaryMuscleGroup: "BICEPS", equipment: "BARBELL", difficulty: 2, description: "Curl the zig-zag (EZ) bar holding the inner grips.", statWeights: accessory },
  { name: "Wide-Grip EZ-Bar Curl", category: "STRENGTH", primaryMuscleGroup: "BICEPS", equipment: "BARBELL", difficulty: 2, description: "Curl the zig-zag (EZ) bar holding the outer grips.", statWeights: accessory },
  { name: "Cable Curl", category: "STRENGTH", primaryMuscleGroup: "BICEPS", equipment: "CABLE", difficulty: 1, description: "On the cable cross with a straight rod, curl the bar up to your shoulders and lower it slowly.", statWeights: accessory },

  // Triceps
  { name: "Two-Arm Dumbbell Overhead Extension", category: "STRENGTH", primaryMuscleGroup: "TRICEPS", equipment: "DUMBBELL", difficulty: 2, description: "Hold one dumbbell with both hands overhead, lower it behind your head and straighten your arms.", statWeights: accessory },
  { name: "One-Arm Dumbbell Overhead Extension", category: "STRENGTH", primaryMuscleGroup: "TRICEPS", equipment: "DUMBBELL", difficulty: 2, description: "One arm at a time, lower the dumbbell behind your head and straighten the elbow.", statWeights: accessory },
  { name: "Cable Overhead Extension", category: "STRENGTH", primaryMuscleGroup: "TRICEPS", equipment: "CABLE", difficulty: 2, description: "Facing away from the cable, extend the rope or bar from behind your head to overhead.", statWeights: accessory },
  { name: "Bar Pushdown", category: "STRENGTH", primaryMuscleGroup: "TRICEPS", equipment: "CABLE", difficulty: 1, description: "On the cable cross, push the bar down until your arms are straight, elbows pinned at your sides.", statWeights: accessory },
  { name: "Rope Pushdown", category: "STRENGTH", primaryMuscleGroup: "TRICEPS", equipment: "CABLE", difficulty: 1, description: "Push the rope down and spread the ends apart at the bottom.", statWeights: accessory },
  { name: "Reverse-Grip Pushdown", category: "STRENGTH", primaryMuscleGroup: "TRICEPS", equipment: "CABLE", difficulty: 2, description: "A pushdown with palms facing up — also works the forearms.", statWeights: accessory },
  { name: "Skull Crusher", category: "STRENGTH", primaryMuscleGroup: "TRICEPS", equipment: "BARBELL", difficulty: 3, description: "Lying on a bench, lower the bar toward your forehead by bending the elbows, then extend.", statWeights: accessory },

  // Forearms
  { name: "Wrist Curl", category: "STRENGTH", primaryMuscleGroup: "FOREARMS", equipment: "DUMBBELL", difficulty: 1, description: "Forearms on your thighs, palms up, curl the weight up using only your wrists.", statWeights: { strength: 0.5, endurance: 0.3, vitality: 0.2 } },
  { name: "Reverse Wrist Curl", category: "STRENGTH", primaryMuscleGroup: "FOREARMS", equipment: "DUMBBELL", difficulty: 1, description: "Like a wrist curl but palms down, lifting the back of the hand.", statWeights: { strength: 0.5, endurance: 0.3, vitality: 0.2 } },

  // Muscle-targeted sessions
  { name: "Neck Flexion", category: "STRENGTH", primaryMuscleGroup: "NECK", equipment: "NONE", difficulty: 2, description: "Lying face up on a bench with a towel-wrapped plate on your forehead (or a harness), tuck your chin to your chest and lower slowly. Go light; stop short of a full stretch.", statWeights: { strength: 0.5, vitality: 0.5 } },
  { name: "Neck Extension", category: "STRENGTH", primaryMuscleGroup: "NECK", equipment: "NONE", difficulty: 2, description: "With a neck harness (or face down on a bench with a plate on the back of your head), lift your head back to neutral and lower with control. Go light.", statWeights: { strength: 0.5, vitality: 0.5 } },
  { name: "Lateral Neck Flexion", category: "STRENGTH", primaryMuscleGroup: "NECK", equipment: "NONE", difficulty: 2, description: "Lying on your side with a light plate held to the side of your head, raise your ear toward your shoulder and lower. Do both sides.", statWeights: { strength: 0.5, vitality: 0.5 } },
  { name: "Reverse Curl", category: "STRENGTH", primaryMuscleGroup: "FOREARMS", equipment: "BARBELL", difficulty: 2, description: "A curl with palms facing down — works the top of the forearm and the brachialis.", statWeights: { strength: 0.6, endurance: 0.2, vitality: 0.2 } },
  { name: "Dead Hang", category: "STRENGTH", primaryMuscleGroup: "FOREARMS", equipment: "BODYWEIGHT", difficulty: 2, description: "Hang from a pull-up bar with straight arms, feet off the floor, for as long as you can. Log the seconds as reps.", statWeights: { strength: 0.4, endurance: 0.4, vitality: 0.2 } },
  { name: "Incline Barbell Bench Press", category: "STRENGTH", primaryMuscleGroup: "CHEST", equipment: "BARBELL", difficulty: 3, description: "On a bench set to about 30°, lower the bar to your upper chest and press back up.", statWeights: lift(0.75) },
  { name: "Low-to-High Cable Fly", category: "STRENGTH", primaryMuscleGroup: "CHEST", equipment: "CABLE", difficulty: 2, description: "With the pulleys set low, sweep the handles up and together in front of your upper chest, then lower slowly.", statWeights: accessory },
  { name: "Decline Push-Up", category: "STRENGTH", primaryMuscleGroup: "CHEST", equipment: "BODYWEIGHT", difficulty: 2, description: "A push-up with your feet raised on a bench, which shifts the work toward the upper chest.", statWeights: { strength: 0.5, endurance: 0.3, vitality: 0.2 } },
  { name: "Close-Grip Bench Press", category: "STRENGTH", primaryMuscleGroup: "TRICEPS", equipment: "BARBELL", difficulty: 3, description: "A bench press with hands about shoulder-width apart and elbows tucked, to load the triceps.", statWeights: lift(0.75) },
  { name: "Incline Dumbbell Curl", category: "STRENGTH", primaryMuscleGroup: "BICEPS", equipment: "DUMBBELL", difficulty: 2, description: "Lying back on a bench set to about 45°, arms hanging behind your body, curl the dumbbells up. The stretch at the bottom is the point.", statWeights: accessory },
  { name: "Concentration Curl", category: "STRENGTH", primaryMuscleGroup: "BICEPS", equipment: "DUMBBELL", difficulty: 1, description: "Seated, elbow braced against your inner thigh, curl the dumbbell up slowly. One arm at a time.", statWeights: accessory },
  { name: "Hanging Leg Raise", category: "STRENGTH", primaryMuscleGroup: "CORE", equipment: "BODYWEIGHT", difficulty: 3, description: "Hanging from a bar, raise your legs (bent knees to start, straight legs when you can) without swinging, then lower slowly.", statWeights: { strength: 0.5, agility: 0.3, vitality: 0.2 } },
  { name: "Cable Crunch", category: "STRENGTH", primaryMuscleGroup: "CORE", equipment: "CABLE", difficulty: 2, description: "Kneeling below a high pulley with the rope by your head, curl your ribs toward your hips and return slowly.", statWeights: { strength: 0.6, endurance: 0.2, vitality: 0.2 } },
  { name: "Ab Wheel Rollout", category: "STRENGTH", primaryMuscleGroup: "CORE", equipment: "NONE", difficulty: 3, description: "From your knees, roll the wheel forward as far as you can control without your lower back sagging, then pull back.", statWeights: { strength: 0.5, endurance: 0.2, vitality: 0.3 } },
  { name: "Bicycle Crunch", category: "STRENGTH", primaryMuscleGroup: "CORE", equipment: "BODYWEIGHT", difficulty: 1, description: "On your back, bring each elbow toward the opposite knee in turn while the other leg extends. Each side counts as one rep.", statWeights: { endurance: 0.4, agility: 0.3, vitality: 0.3 } },
  { name: "Barbell Hip Thrust", category: "STRENGTH", primaryMuscleGroup: "GLUTES", equipment: "BARBELL", difficulty: 3, description: "Upper back on a bench, bar across your hips, drive your hips up until your body is straight from shoulders to knees and squeeze.", statWeights: lift(0.7) },
  { name: "Romanian Deadlift", category: "STRENGTH", primaryMuscleGroup: "HAMSTRINGS", equipment: "BARBELL", difficulty: 3, description: "Knees soft, push your hips back and lower the bar along your legs until you feel a hamstring stretch, then stand up.", statWeights: lift(0.75) },
  { name: "Bulgarian Split Squat", category: "STRENGTH", primaryMuscleGroup: "GLUTES", equipment: "DUMBBELL", difficulty: 3, description: "Back foot on a bench, lower straight down on the front leg, leaning slightly forward for more glutes. Do both legs.", statWeights: { strength: 0.6, agility: 0.2, vitality: 0.2 } },
  { name: "Hip Abduction Machine", category: "STRENGTH", primaryMuscleGroup: "GLUTES", equipment: "MACHINE", difficulty: 1, description: "Seated in the machine, push your knees out against the pads and return slowly — works the side glutes.", statWeights: accessory },
  { name: "Single-Leg Calf Raise", category: "STRENGTH", primaryMuscleGroup: "CALVES", equipment: "BODYWEIGHT", difficulty: 2, description: "On one foot on the edge of a step, lower your heel fully and rise as high as you can. Hold a dumbbell to make it harder.", statWeights: { strength: 0.5, endurance: 0.3, vitality: 0.2 } },
  { name: "Cable Lateral Raise", category: "STRENGTH", primaryMuscleGroup: "SHOULDERS", equipment: "CABLE", difficulty: 2, description: "Standing side-on to a low pulley, raise the handle out to shoulder height. The cable keeps tension on the side delt all the way down.", statWeights: accessory },
  { name: "Face Pull", category: "STRENGTH", primaryMuscleGroup: "SHOULDERS", equipment: "CABLE", difficulty: 2, description: "With a rope at forehead height, pull the ends toward your face, elbows high, and squeeze your shoulder blades.", statWeights: accessory },
];
