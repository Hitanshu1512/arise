import { db } from "@/lib/db";
import type { Prisma } from "@prisma/client";
import { DEFAULT_TIMEZONE } from "@/lib/datetime";

type DbClient = typeof db | Prisma.TransactionClient;

// Default stat allocation for a brand-new character. Kept here (not inline
// in the signup route) so the "what does a new character look like" rule
// lives in one place.
const STARTING_STAT_KEYS = ["strength", "endurance", "agility", "vitality"];

/**
 * Creates a CharacterProfile for a freshly registered user, with all core
 * stats initialized to 0. Called inside the signup transaction (pass the
 * transaction client), so a failure here rolls the new user back too.
 * Throws if the stat definitions are missing (seed not run) rather than
 * creating a character with no stats.
 */
export async function createCharacterForUser(client: DbClient, userId: string) {
  const stats = await client.stat.findMany({
    where: { key: { in: STARTING_STAT_KEYS } },
  });

  if (stats.length !== STARTING_STAT_KEYS.length) {
    throw new Error(
      `Stat definitions missing (found ${stats.length}/${STARTING_STAT_KEYS.length}) — run \`npm run db:seed\``
    );
  }

  return client.characterProfile.create({
    data: {
      userId,
      stats: {
        create: stats.map((stat) => ({ statId: stat.id, value: 0 })),
      },
    },
    include: { stats: { include: { stat: true } } },
  });
}

/**
 * Fetches the full dashboard-ready character profile for a user: level, XP,
 * title, streak, and all stat values. Returns null if no profile exists yet
 * (shouldn't normally happen post-signup, but callers must handle it —
 * see the empty/error state handling in the dashboard page).
 */
export async function getCharacterForUser(userId: string) {
  return db.characterProfile.findUnique({
    where: { userId },
    include: { stats: { include: { stat: true } } },
  });
}

/**
 * Fetches user + character info for the Profile page — a lightweight join
 * of account data (username/email/member-since) and character summary
 * (level/title/streak), avoiding two separate round trips from the page.
 */
export async function getUserProfileSummary(userId: string) {
  const user = await db.user.findUnique({
    where: { id: userId },
    include: { characterProfile: true },
  });
  return user;
}

export async function getUserTimezone(userId: string): Promise<string> {
  const user = await db.user.findUnique({ where: { id: userId }, select: { timezone: true } });
  return user?.timezone || DEFAULT_TIMEZONE;
}

/** Changes only how future activity is bucketed into days/weeks. Past
 * streak days, completed sessions and quest instances keep the values they
 * were recorded with. */
export async function updateUserTimezone(userId: string, timeZone: string) {
  return db.user.update({ where: { id: userId }, data: { timezone: timeZone }, select: { timezone: true } });
}

/** The user's display unit for weights (storage is always kg). */
export async function getWeightUnit(userId: string): Promise<"KG" | "LB"> {
  const user = await db.user.findUnique({ where: { id: userId }, select: { weightUnit: true } });
  return user?.weightUnit ?? "KG";
}

export async function updateWeightUnit(userId: string, unit: "KG" | "LB") {
  return db.user.update({ where: { id: userId }, data: { weightUnit: unit }, select: { weightUnit: true } });
}
