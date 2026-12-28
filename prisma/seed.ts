import { GYM_EXERCISES } from "./gym-exercises";
import { PrismaClient, ExerciseCategory, MuscleGroup, Equipment, RequirementType, Prisma } from "@prisma/client";

const prisma = new PrismaClient();

// Core stats — matches the "CORE STATS" grid in the dashboard design (§9 of the design doc).
const STATS = [
  { key: "strength", name: "Strength", description: "Raw force output — driven by heavy compound lifts." },
  { key: "endurance", name: "Endurance", description: "Sustained effort capacity — driven by cardio and high-volume work." },
  { key: "agility", name: "Agility", description: "Speed and coordination — driven by explosive/mobility work." },
  { key: "vitality", name: "Vitality", description: "Overall resilience — driven by consistency and full-body volume." },
];

// Small starter exercise library. statWeights map to the Stat.key values above
// and are consumed by the XP/stat engine built in a later phase — kept here now
// so the exercise model isn't shipped with empty/fake data.
const EXERCISES: Array<{
  name: string;
  category: ExerciseCategory;
  primaryMuscleGroup: MuscleGroup;
  equipment: Equipment;
  difficulty: number;
  description: string;
  statWeights: Record<string, number>;
}> = [
  { name: "Barbell Back Squat", category: "STRENGTH", primaryMuscleGroup: "QUADS", equipment: "BARBELL", difficulty: 3, description: "A compound lower-body lift — bar racked across the upper back, squat to depth, drive back up through the heels.", statWeights: { strength: 0.7, vitality: 0.3 } },
  { name: "Deadlift", category: "STRENGTH", primaryMuscleGroup: "HAMSTRINGS", equipment: "BARBELL", difficulty: 4, description: "A hip-hinge pull from the floor engaging the entire posterior chain — keep the bar close and the spine neutral.", statWeights: { strength: 0.8, vitality: 0.2 } },
  { name: "Bench Press", category: "STRENGTH", primaryMuscleGroup: "CHEST", equipment: "BARBELL", difficulty: 3, description: "A horizontal press from a supine position — lower the bar to the chest with control, press back to lockout.", statWeights: { strength: 0.75, agility: 0.25 } },
  { name: "Pull-Up", category: "STRENGTH", primaryMuscleGroup: "BACK", equipment: "BODYWEIGHT", difficulty: 3, description: "A vertical pull from a dead hang to chin over the bar — builds back width and grip strength.", statWeights: { strength: 0.6, agility: 0.4 } },
  { name: "Overhead Press", category: "STRENGTH", primaryMuscleGroup: "SHOULDERS", equipment: "BARBELL", difficulty: 3, description: "A standing vertical press from shoulders to overhead lockout — braces the entire core under load.", statWeights: { strength: 0.7, agility: 0.3 } },
  { name: "Running (Steady State)", category: "CARDIO", primaryMuscleGroup: "FULL_BODY", equipment: "NONE", difficulty: 2, description: "Continuous aerobic running at a sustainable pace — builds baseline cardiovascular endurance.", statWeights: { endurance: 0.8, vitality: 0.2 } },
  { name: "Rowing Intervals", category: "CARDIO", primaryMuscleGroup: "FULL_BODY", equipment: "ROWER", difficulty: 3, description: "Alternating high-effort and recovery intervals on a rowing machine — full-body conditioning.", statWeights: { endurance: 0.6, strength: 0.2, agility: 0.2 } },
  { name: "Jump Rope", category: "CARDIO", primaryMuscleGroup: "CALVES", equipment: "JUMP_ROPE", difficulty: 2, description: "Continuous rope skipping — builds footwork, coordination, and cardiovascular capacity.", statWeights: { agility: 0.6, endurance: 0.4 } },
  { name: "Mobility Flow", category: "MOBILITY", primaryMuscleGroup: "FULL_BODY", equipment: "NONE", difficulty: 1, description: "A guided sequence of dynamic stretches and joint circles — improves range of motion and recovery.", statWeights: { vitality: 0.6, agility: 0.4 } },
  { name: "Farmer's Carry", category: "STRENGTH", primaryMuscleGroup: "FOREARMS", equipment: "DUMBBELL", difficulty: 2, description: "Walk a set distance carrying a heavy weight in each hand — builds grip, core stability, and full-body tension.", statWeights: { strength: 0.4, vitality: 0.4, endurance: 0.2 } },
];

async function main() {
  for (const stat of STATS) {
    await prisma.stat.upsert({
      where: { key: stat.key },
      update: {},
      create: stat,
    });
  }

  // name is now @unique at the schema level, so this upsert is a true
  // idempotent seed — safe to re-run without the old findFirst-then-create
  // workaround.
  for (const exercise of [...EXERCISES, ...GYM_EXERCISES]) {
    await prisma.exercise.upsert({
      where: { name: exercise.name },
      update: {},
      create: exercise,
    });
  }

  for (const quest of QUESTS) {
    await prisma.questDefinition.upsert({
      where: { key: quest.key },
      update: {},
      create: quest,
    });
  }

  for (const achievement of ACHIEVEMENTS) {
    await prisma.achievementDefinition.upsert({
      where: { key: achievement.key },
      update: {},
      create: achievement,
    });
  }

  let nodeCount = 0;
  for (const [order, tree] of SKILL_TREES.entries()) {
    const { nodes, ...treeData } = tree;
    const saved = await prisma.skillTree.upsert({
      where: { key: tree.key },
      update: {},
      create: { ...treeData, order },
    });
    for (const node of nodes) {
      await prisma.skillNode.upsert({
        where: { key: node.key },
        update: {},
        create: { ...node, treeId: saved.id },
      });
      nodeCount += 1;
    }
  }

  console.log(
    `Seeded ${STATS.length} stats, ${EXERCISES.length} exercises, ${QUESTS.length} quests, ${ACHIEVEMENTS.length} achievements, ${SKILL_TREES.length} skill trees (${nodeCount} skills).`
  );
}

// Initial quests (Phase 6) — data rows only, no code changes needed to add
// more later since the evaluator is generic over requirementType.
const QUESTS: Array<{
  key: string;
  name: string;
  description: string;
  period: "DAILY" | "WEEKLY";
  requirementType: RequirementType;
  requirementConfig: Prisma.InputJsonObject;
  xpReward: number;
}> = [
  // Daily quests (Phase 2 of the tryarise-inspired update): a short checklist
  // that resets at the user's local midnight.
  {
    key: "daily-1-workout",
    name: "Show Up",
    description: "Complete a workout today.",
    period: "DAILY",
    requirementType: "WORKOUT_COUNT",
    requirementConfig: { target: 1 },
    xpReward: 30,
  },
  {
    key: "daily-1-pr",
    name: "Beat Yesterday",
    description: "Set a personal record today.",
    period: "DAILY",
    requirementType: "PR_COUNT",
    requirementConfig: { target: 1 },
    xpReward: 40,
  },
  {
    key: "daily-mobility",
    name: "Loosen Up",
    description: "Include a mobility exercise in a workout today.",
    period: "DAILY",
    requirementType: "CATEGORY_WORKOUT_COUNT",
    requirementConfig: { target: 1, category: "MOBILITY" },
    xpReward: 25,
  },
  {
    key: "weekly-3-workouts",
    name: "Consistent Effort",
    description: "Complete 3 workouts this week.",
    period: "WEEKLY",
    requirementType: "WORKOUT_COUNT",
    requirementConfig: { target: 3 },
    xpReward: 150,
  },
  {
    key: "weekly-5-strength-workouts",
    name: "Iron Discipline",
    description: "Complete 5 strength workouts this week.",
    period: "WEEKLY",
    requirementType: "CATEGORY_WORKOUT_COUNT",
    requirementConfig: { target: 5, category: "STRENGTH" },
    xpReward: 250,
  },
  {
    key: "weekly-2-prs",
    name: "Chasing Records",
    description: "Set 2 personal records this week.",
    period: "WEEKLY",
    requirementType: "PR_COUNT",
    requirementConfig: { target: 2 },
    xpReward: 200,
  },
  {
    key: "weekly-7-day-streak",
    name: "Unbroken",
    description: "Maintain a 7-day workout streak.",
    period: "WEEKLY",
    requirementType: "STREAK_LENGTH",
    requirementConfig: { target: 7 },
    xpReward: 300,
  },
];

// Initial achievements (Phase 6) — same principle, data rows only.
const ACHIEVEMENTS: Array<{
  key: string;
  name: string;
  description: string;
  category: "WORKOUT" | "STREAK" | "PR" | "PROGRESSION";
  requirementType: RequirementType;
  requirementConfig: Prisma.InputJsonObject;
  xpReward: number;
}> = [
  { key: "first-workout", name: "First Workout", description: "Complete your first workout.", category: "WORKOUT", requirementType: "WORKOUT_COUNT", requirementConfig: { target: 1 }, xpReward: 50 },
  { key: "10-workouts", name: "10 Workouts", description: "Complete 10 workouts.", category: "WORKOUT", requirementType: "WORKOUT_COUNT", requirementConfig: { target: 10 }, xpReward: 100 },
  { key: "25-workouts", name: "25 Workouts", description: "Complete 25 workouts.", category: "WORKOUT", requirementType: "WORKOUT_COUNT", requirementConfig: { target: 25 }, xpReward: 250 },
  { key: "50-workouts", name: "50 Workouts", description: "Complete 50 workouts.", category: "WORKOUT", requirementType: "WORKOUT_COUNT", requirementConfig: { target: 50 }, xpReward: 500 },
  { key: "100-workouts", name: "100 Workouts", description: "Complete 100 workouts.", category: "WORKOUT", requirementType: "WORKOUT_COUNT", requirementConfig: { target: 100 }, xpReward: 1000 },
  { key: "3-day-streak", name: "3-Day Streak", description: "Reach a 3-day workout streak.", category: "STREAK", requirementType: "STREAK_LENGTH", requirementConfig: { target: 3 }, xpReward: 75 },
  { key: "7-day-streak", name: "7-Day Streak", description: "Reach a 7-day workout streak.", category: "STREAK", requirementType: "STREAK_LENGTH", requirementConfig: { target: 7 }, xpReward: 200 },
  { key: "30-day-streak", name: "30-Day Streak", description: "Reach a 30-day workout streak.", category: "STREAK", requirementType: "STREAK_LENGTH", requirementConfig: { target: 30 }, xpReward: 750 },
  { key: "first-pr", name: "First Personal Record", description: "Set your first personal record.", category: "PR", requirementType: "PR_COUNT", requirementConfig: { target: 1 }, xpReward: 50 },
  { key: "5-prs", name: "5 Personal Records", description: "Set 5 personal records.", category: "PR", requirementType: "PR_COUNT", requirementConfig: { target: 5 }, xpReward: 150 },
  { key: "10-prs", name: "10 Personal Records", description: "Set 10 personal records.", category: "PR", requirementType: "PR_COUNT", requirementConfig: { target: 10 }, xpReward: 300 },
  { key: "level-5", name: "Level 5", description: "Reach character level 5.", category: "PROGRESSION", requirementType: "LEVEL_REACHED", requirementConfig: { target: 5 }, xpReward: 100 },
  { key: "level-10", name: "Level 10", description: "Reach character level 10.", category: "PROGRESSION", requirementType: "LEVEL_REACHED", requirementConfig: { target: 10 }, xpReward: 250 },
  { key: "level-25", name: "Level 25", description: "Reach character level 25.", category: "PROGRESSION", requirementType: "LEVEL_REACHED", requirementConfig: { target: 25 }, xpReward: 600 },
];

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

// Skill trees (Phase 7) — one per core stat, same shape for each: a root,
// a second step, a fork into two specialisations, and a capstone that needs
// both. Data rows only; the rules live in services/skillEngine.ts.
type SeedSkillNode = {
  key: string;
  name: string;
  description: string;
  tier: number;
  position: number;
  cost: number;
  requiredStatValue: number;
  requiredLevel: number;
  prerequisiteKeys: string[];
  titleReward: string;
};

function treeNodes(
  prefix: string,
  n: Array<{ name: string; description: string; title: string }>
): SeedSkillNode[] {
  const [root, second, left, right, capstone] = n as [typeof n[0], typeof n[0], typeof n[0], typeof n[0], typeof n[0]];
  return [
    { key: `${prefix}-1`, ...pick(root), tier: 1, position: 0, cost: 1, requiredStatValue: 5, requiredLevel: 1, prerequisiteKeys: [] },
    { key: `${prefix}-2`, ...pick(second), tier: 2, position: 0, cost: 1, requiredStatValue: 20, requiredLevel: 3, prerequisiteKeys: [`${prefix}-1`] },
    { key: `${prefix}-3a`, ...pick(left), tier: 3, position: 0, cost: 2, requiredStatValue: 50, requiredLevel: 6, prerequisiteKeys: [`${prefix}-2`] },
    { key: `${prefix}-3b`, ...pick(right), tier: 3, position: 1, cost: 2, requiredStatValue: 50, requiredLevel: 6, prerequisiteKeys: [`${prefix}-2`] },
    { key: `${prefix}-4`, ...pick(capstone), tier: 4, position: 0, cost: 3, requiredStatValue: 120, requiredLevel: 10, prerequisiteKeys: [`${prefix}-3a`, `${prefix}-3b`] },
  ];
}

function pick(n: { name: string; description: string; title: string }) {
  return { name: n.name, description: n.description, titleReward: n.title };
}

const SKILL_TREES: Array<{ key: string; statKey: string; name: string; description: string; nodes: SeedSkillNode[] }> = [
  {
    key: "strength-tree",
    statKey: "strength",
    name: "Path of Iron",
    description: "Grows with Strength. Built by heavy compound lifts.",
    nodes: treeNodes("strength", [
      { name: "Steady Grip", description: "Your first steps under load. Hands and core learn to hold tension.", title: "Grip Keeper" },
      { name: "Loaded Frame", description: "A base of regular heavy sets across the whole body.", title: "Frame Builder" },
      { name: "Pressing Power", description: "Specialise in pushing: bench and overhead pressing.", title: "Press Adept" },
      { name: "Pulling Power", description: "Specialise in pulling: deadlifts, rows and pull-ups.", title: "Pull Adept" },
      { name: "Iron Summit", description: "Mastery of both pressing and pulling.", title: "Ironbound" },
    ]),
  },
  {
    key: "endurance-tree",
    statKey: "endurance",
    name: "Path of the Long Road",
    description: "Grows with Endurance. Built by cardio and high-volume work.",
    nodes: treeNodes("endurance", [
      { name: "First Mile", description: "The habit of sustained effort begins.", title: "Mile Walker" },
      { name: "Steady Engine", description: "Your heart and lungs settle into longer sessions.", title: "Engine Keeper" },
      { name: "Deep Breath", description: "Specialise in long, steady-state efforts.", title: "Deep Breather" },
      { name: "Hold the Pace", description: "Specialise in hard intervals and recovery.", title: "Pacesetter" },
      { name: "Tireless", description: "Mastery of both distance and intensity.", title: "The Tireless" },
    ]),
  },
  {
    key: "agility-tree",
    statKey: "agility",
    name: "Path of Swiftness",
    description: "Grows with Agility. Built by explosive and coordination work.",
    nodes: treeNodes("agility", [
      { name: "Light Feet", description: "Coordination and rhythm start to click.", title: "Light-Footed" },
      { name: "Quick Reflex", description: "Faster reactions from regular dynamic work.", title: "Reflex Runner" },
      { name: "Footwork", description: "Specialise in precise, rhythmic movement.", title: "Footwork Artist" },
      { name: "Explosive Start", description: "Specialise in power off the mark.", title: "Sprinter" },
      { name: "Windstep", description: "Mastery of both control and speed.", title: "Windstepper" },
    ]),
  },
  {
    key: "vitality-tree",
    statKey: "vitality",
    name: "Path of Deep Roots",
    description: "Grows with Vitality. Built by consistency, mobility and full-body work.",
    nodes: treeNodes("vitality", [
      { name: "Recovery Habit", description: "You start treating recovery as part of training.", title: "Restorer" },
      { name: "Grounded Base", description: "A steady base of full-body work.", title: "Grounded" },
      { name: "Joint Care", description: "Specialise in mobility and range of motion.", title: "Supple" },
      { name: "Daily Rhythm", description: "Specialise in showing up, day after day.", title: "Rhythm Keeper" },
      { name: "Unshaken", description: "Mastery of both resilience and routine.", title: "The Unshaken" },
    ]),
  },
];
