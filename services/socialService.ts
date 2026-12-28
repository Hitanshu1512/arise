// Friends, feeds, kudos, leaderboards and squads.
//
// Privacy rules, enforced here and nowhere else:
//  - A user's activity is visible to themselves, their accepted friends, and
//    members of any squad they share — and to others only while the owner's
//    sharing switch for that kind of activity is on.
//  - Profiles (level, rank, streak) are visible to the user and accepted friends only.
//  - Search returns usernames only, so nothing else leaks to strangers.
import { randomBytes } from "node:crypto";
import type { ActivityType, Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { getPeriodWindow } from "@/services/questEngine";
import { SWITCH_FOR_TYPE, describeActivity, type ActivityTypeName } from "@/services/activityEngine";

export const LIMITS = {
  PENDING_OUTGOING: 50,
  FRIENDS: 500,
  SQUAD_MEMBERS: 20,
  SQUADS_PER_USER: 10,
  SQUADS_OWNED: 5,
  FEED_PAGE: 30,
};

export class SocialError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

function newCode(): string {
  // 12 characters from a URL-safe alphabet without look-alikes.
  const alphabet = "abcdefghjkmnpqrstuvwxyz23456789";
  const bytes = randomBytes(12);
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}

// ── Relationships ────────────────────────────────────────────────────

export async function friendIdsOf(userId: string): Promise<string[]> {
  const rows = await db.friendship.findMany({
    where: { status: "ACCEPTED", OR: [{ requesterId: userId }, { addresseeId: userId }] },
    select: { requesterId: true, addresseeId: true },
  });
  return rows.map((r) => (r.requesterId === userId ? r.addresseeId : r.requesterId));
}

export async function areFriends(a: string, b: string): Promise<boolean> {
  if (a === b) return false;
  const row = await db.friendship.findFirst({
    where: { status: "ACCEPTED", OR: [{ requesterId: a, addresseeId: b }, { requesterId: b, addresseeId: a }] },
    select: { id: true },
  });
  return !!row;
}

async function squadmateIdsOf(userId: string): Promise<string[]> {
  const rows = await db.squadMember.findMany({
    where: { squad: { members: { some: { userId } } }, userId: { not: userId } },
    select: { userId: true },
    distinct: ["userId"],
  });
  return rows.map((r) => r.userId);
}

/** Activity owned by someone else is shown only for event types whose switch is on. */
function sharedByOwner(): Prisma.ActivityEventWhereInput {
  return {
    OR: (Object.keys(SWITCH_FOR_TYPE) as ActivityTypeName[]).map((type) => ({
      type: type as ActivityType,
      user: { [SWITCH_FOR_TYPE[type]]: true },
    })),
  };
}

export type RelationshipState = "self" | "friends" | "request_sent" | "request_received" | "none";

export async function relationshipBetween(viewerId: string, otherId: string): Promise<{ state: RelationshipState; requestId?: string }> {
  if (viewerId === otherId) return { state: "self" };
  const row = await db.friendship.findFirst({
    where: { OR: [{ requesterId: viewerId, addresseeId: otherId }, { requesterId: otherId, addresseeId: viewerId }] },
  });
  if (!row) return { state: "none" };
  if (row.status === "ACCEPTED") return { state: "friends", requestId: row.id };
  return { state: row.requesterId === viewerId ? "request_sent" : "request_received", requestId: row.id };
}

// ── Search, invites, requests ────────────────────────────────────────

export async function searchUsers(viewerId: string, query: string) {
  const q = query.trim();
  if (q.length < 2) return [];
  const users = await db.user.findMany({
    where: { username: { startsWith: q, mode: "insensitive" }, id: { not: viewerId } },
    select: { id: true, username: true },
    orderBy: { username: "asc" },
    take: 10,
  });
  return Promise.all(users.map(async (u) => ({ username: u.username, ...(await relationshipBetween(viewerId, u.id)) })));
}

export async function getOrCreateInviteCode(userId: string, reset = false): Promise<string> {
  const user = await db.user.findUniqueOrThrow({ where: { id: userId }, select: { inviteCode: true } });
  if (user.inviteCode && !reset) return user.inviteCode;
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = newCode();
    try {
      await db.user.update({ where: { id: userId }, data: { inviteCode: code } });
      return code;
    } catch (err) {
      if ((err as { code?: string }).code !== "P2002") throw err;
    }
  }
  throw new Error("Could not create an invite code");
}

export async function findUserByInviteCode(code: string) {
  if (!/^[a-z0-9]{6,32}$/.test(code)) return null;
  return db.user.findUnique({ where: { inviteCode: code }, select: { id: true, username: true } });
}

/** Sends a friend request. If the other person already asked you, this accepts theirs instead. */
export async function sendFriendRequest(viewerId: string, target: { username?: string; inviteCode?: string }) {
  const other = target.inviteCode
    ? await findUserByInviteCode(target.inviteCode)
    : target.username
      ? await db.user.findFirst({ where: { username: { equals: target.username, mode: "insensitive" } }, select: { id: true, username: true } })
      : null;
  if (!other) throw new SocialError("No user found", 404);
  if (other.id === viewerId) throw new SocialError("You can't add yourself");

  const rel = await relationshipBetween(viewerId, other.id);
  if (rel.state === "friends") return { status: "already_friends" as const, username: other.username };
  if (rel.state === "request_sent") return { status: "already_sent" as const, username: other.username };
  if (rel.state === "request_received") {
    await db.friendship.update({ where: { id: rel.requestId }, data: { status: "ACCEPTED", respondedAt: new Date() } });
    return { status: "accepted" as const, username: other.username };
  }

  const pending = await db.friendship.count({ where: { requesterId: viewerId, status: "PENDING" } });
  if (pending >= LIMITS.PENDING_OUTGOING) throw new SocialError("Too many pending requests — wait for some to be answered");
  if ((await friendIdsOf(viewerId)).length >= LIMITS.FRIENDS) throw new SocialError("Friend limit reached");
  try {
    await db.friendship.create({ data: { requesterId: viewerId, addresseeId: other.id } });
  } catch (err) {
    if ((err as { code?: string }).code !== "P2002") throw err; // a double tap: the first one won
  }
  return { status: "sent" as const, username: other.username };
}

export async function respondToRequest(viewerId: string, requestId: string, accept: boolean) {
  const row = await db.friendship.findUnique({ where: { id: requestId } });
  if (!row || row.addresseeId !== viewerId || row.status !== "PENDING") throw new SocialError("Request not found", 404);
  if (accept) {
    await db.friendship.update({ where: { id: requestId }, data: { status: "ACCEPTED", respondedAt: new Date() } });
  } else {
    await db.friendship.delete({ where: { id: requestId } });
  }
}

export async function cancelRequest(viewerId: string, requestId: string) {
  const { count } = await db.friendship.deleteMany({ where: { id: requestId, requesterId: viewerId, status: "PENDING" } });
  if (count === 0) throw new SocialError("Request not found", 404);
}

export async function removeFriend(viewerId: string, username: string) {
  const other = await db.user.findUnique({ where: { username }, select: { id: true } });
  if (!other) throw new SocialError("Not found", 404);
  const { count } = await db.friendship.deleteMany({
    where: { status: "ACCEPTED", OR: [{ requesterId: viewerId, addresseeId: other.id }, { requesterId: other.id, addresseeId: viewerId }] },
  });
  if (count === 0) throw new SocialError("Not friends", 404);
}

export async function listFriendsPage(viewerId: string) {
  const [friendships, incoming, outgoing] = await Promise.all([
    db.friendship.findMany({
      where: { status: "ACCEPTED", OR: [{ requesterId: viewerId }, { addresseeId: viewerId }] },
      include: {
        requester: { select: { id: true, username: true, characterProfile: { select: { level: true, title: true } } } },
        addressee: { select: { id: true, username: true, characterProfile: { select: { level: true, title: true } } } },
      },
      orderBy: { respondedAt: "desc" },
    }),
    db.friendship.findMany({
      where: { addresseeId: viewerId, status: "PENDING" },
      include: { requester: { select: { username: true } } },
      orderBy: { createdAt: "desc" },
    }),
    db.friendship.findMany({
      where: { requesterId: viewerId, status: "PENDING" },
      include: { addressee: { select: { username: true } } },
      orderBy: { createdAt: "desc" },
    }),
  ]);
  return {
    friends: friendships.map((f) => {
      const u = f.requesterId === viewerId ? f.addressee : f.requester;
      return { username: u.username, level: u.characterProfile?.level ?? 1, title: u.characterProfile?.title ?? "" };
    }),
    incoming: incoming.map((r) => ({ id: r.id, username: r.requester.username, createdAt: r.createdAt })),
    outgoing: outgoing.map((r) => ({ id: r.id, username: r.addressee.username, createdAt: r.createdAt })),
  };
}

// ── Feed and kudos ───────────────────────────────────────────────────

async function feedFor(viewerId: string, ownerIds: string[], before?: Date) {
  const others = ownerIds.filter((id) => id !== viewerId);
  // Records are written in the viewer's own unit (stored values are kg).
  const unit = (await db.user.findUnique({ where: { id: viewerId }, select: { weightUnit: true } }))?.weightUnit ?? "KG";
  const includeSelf = ownerIds.includes(viewerId);
  const events = await db.activityEvent.findMany({
    where: {
      ...(before ? { createdAt: { lt: before } } : {}),
      OR: [
        ...(includeSelf ? [{ userId: viewerId }] : []),
        ...(others.length ? [{ userId: { in: others }, ...sharedByOwner() }] : []),
      ],
    },
    include: {
      user: { select: { username: true } },
      _count: { select: { kudos: true } },
      kudos: { where: { userId: viewerId }, select: { id: true } },
    },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: LIMITS.FEED_PAGE,
  });
  return events.map((e) => ({
    id: e.id,
    username: e.user.username,
    isMine: e.userId === viewerId,
    type: e.type,
    text: describeActivity(e.type as ActivityTypeName, e.payload as Record<string, unknown>, unit),
    createdAt: e.createdAt,
    kudosCount: e._count.kudos,
    kudosGiven: e.kudos.length > 0,
  }));
}

/** Your own activity plus everything friends and squad-mates share. */
export async function getFeed(viewerId: string, before?: Date) {
  const ids = new Set([viewerId, ...(await friendIdsOf(viewerId)), ...(await squadmateIdsOf(viewerId))]);
  return feedFor(viewerId, [...ids], before);
}

export async function canSeeEvent(viewerId: string, eventId: string): Promise<boolean> {
  const event = await db.activityEvent.findUnique({ where: { id: eventId }, select: { userId: true, type: true, user: true } });
  if (!event) return false;
  if (event.userId === viewerId) return true;
  const switchOn = event.user[SWITCH_FOR_TYPE[event.type as ActivityTypeName]];
  if (!switchOn) return false;
  if (await areFriends(viewerId, event.userId)) return true;
  const shared = await db.squad.count({ where: { AND: [{ members: { some: { userId: viewerId } } }, { members: { some: { userId: event.userId } } }] } });
  return shared > 0;
}

export async function setKudos(viewerId: string, eventId: string, on: boolean) {
  if (!(await canSeeEvent(viewerId, eventId))) throw new SocialError("Not found", 404);
  const event = await db.activityEvent.findUniqueOrThrow({ where: { id: eventId }, select: { userId: true } });
  if (event.userId === viewerId) throw new SocialError("You can't give kudos to yourself");
  if (on) {
    await db.kudos.upsert({ where: { eventId_userId: { eventId, userId: viewerId } }, create: { eventId, userId: viewerId }, update: {} });
  } else {
    await db.kudos.deleteMany({ where: { eventId, userId: viewerId } });
  }
  return db.kudos.count({ where: { eventId } });
}

// ── Profiles ─────────────────────────────────────────────────────────

/** A friend's (or your own) profile; null for anyone else. */
export async function getFriendProfile(viewerId: string, username: string) {
  const user = await db.user.findUnique({
    where: { username },
    select: { id: true, username: true, timezone: true, characterProfile: { include: { stats: { include: { stat: true } } } } },
  });
  if (!user) return { found: false as const };
  const rel = await relationshipBetween(viewerId, user.id);
  if (rel.state !== "self" && rel.state !== "friends") return { found: true as const, visible: false as const, username: user.username, relationship: rel };
  const events = await feedFor(viewerId, [user.id]);
  return { found: true as const, visible: true as const, username: user.username, relationship: rel, timezone: user.timezone, character: user.characterProfile, events };
}

// ── Leaderboards ─────────────────────────────────────────────────────

async function weeklyXpBoard(viewerId: string, ownerIds: string[], now: Date, timeZone: string) {
  const { start, end } = getPeriodWindow("WEEKLY", now, timeZone);
  const users = await db.user.findMany({
    where: { id: { in: ownerIds }, OR: [{ id: viewerId }, { shareLeaderboard: true }] },
    select: { id: true, username: true, characterProfile: { select: { level: true } } },
  });
  const sums = await db.xPTransaction.groupBy({
    by: ["userId"],
    where: { userId: { in: users.map((u) => u.id) }, createdAt: { gte: start, lt: end } },
    _sum: { amount: true },
  });
  const xpBy = new Map(sums.map((s) => [s.userId, s._sum.amount ?? 0]));
  return {
    weekStart: start,
    weekEnd: end,
    rows: users
      .map((u) => ({ username: u.username, level: u.characterProfile?.level ?? 1, weeklyXp: xpBy.get(u.id) ?? 0, isMe: u.id === viewerId }))
      .sort((a, b) => b.weeklyXp - a.weeklyXp || b.level - a.level || a.username.localeCompare(b.username))
      .map((row, i) => ({ ...row, place: i + 1 })),
  };
}

export async function getFriendsLeaderboard(viewerId: string, now: Date, timeZone: string) {
  return weeklyXpBoard(viewerId, [viewerId, ...(await friendIdsOf(viewerId))], now, timeZone);
}

// ── Squads ───────────────────────────────────────────────────────────

export async function listMySquads(userId: string) {
  const rows = await db.squadMember.findMany({
    where: { userId },
    include: { squad: { include: { _count: { select: { members: true } } } } },
    orderBy: { joinedAt: "asc" },
  });
  return rows.map((r) => ({ id: r.squad.id, name: r.squad.name, role: r.role, memberCount: r.squad._count.members }));
}

export async function createSquad(userId: string, name: string) {
  const clean = name.trim().replace(/\s+/g, " ");
  if (clean.length < 2 || clean.length > 40) throw new SocialError("Squad names are 2–40 characters");
  if ((await db.squad.count({ where: { ownerId: userId } })) >= LIMITS.SQUADS_OWNED) throw new SocialError(`You can own up to ${LIMITS.SQUADS_OWNED} squads`);
  if ((await db.squadMember.count({ where: { userId } })) >= LIMITS.SQUADS_PER_USER) throw new SocialError(`You can be in up to ${LIMITS.SQUADS_PER_USER} squads`);
  return db.squad.create({
    data: { name: clean, ownerId: userId, inviteCode: newCode(), members: { create: { userId, role: "OWNER" } } },
    select: { id: true },
  });
}

async function membership(userId: string, squadId: string) {
  return db.squadMember.findUnique({ where: { squadId_userId: { squadId, userId } } });
}

export async function getSquadByInvite(code: string) {
  if (!/^[a-z0-9]{6,32}$/.test(code)) return null;
  return db.squad.findUnique({ where: { inviteCode: code }, select: { id: true, name: true, _count: { select: { members: true } } } });
}

export async function joinSquad(userId: string, code: string) {
  return db.$transaction(async (tx) => {
    const squad = await tx.squad.findUnique({ where: { inviteCode: code }, select: { id: true } });
    if (!squad) throw new SocialError("This invite link isn't valid any more", 404);
    // Lock the squad row so two people joining at once can't pass the size cap.
    await tx.$queryRaw`SELECT id FROM "Squad" WHERE id = ${squad.id} FOR UPDATE`;
    const already = await tx.squadMember.findUnique({ where: { squadId_userId: { squadId: squad.id, userId } } });
    if (already) return { id: squad.id, joined: false };
    if ((await tx.squadMember.count({ where: { squadId: squad.id } })) >= LIMITS.SQUAD_MEMBERS) throw new SocialError(`This squad is full (${LIMITS.SQUAD_MEMBERS} members)`);
    if ((await tx.squadMember.count({ where: { userId } })) >= LIMITS.SQUADS_PER_USER) throw new SocialError(`You can be in up to ${LIMITS.SQUADS_PER_USER} squads`);
    await tx.squadMember.create({ data: { squadId: squad.id, userId } });
    return { id: squad.id, joined: true };
  });
}

/** Squad page data, for members only. */
export async function getSquad(viewerId: string, squadId: string, now: Date, timeZone: string) {
  const me = await membership(viewerId, squadId);
  if (!me) return null;
  const squad = await db.squad.findUniqueOrThrow({
    where: { id: squadId },
    include: { members: { include: { user: { select: { id: true, username: true } } }, orderBy: { joinedAt: "asc" } } },
  });
  const memberIds = squad.members.map((m) => m.userId);
  const [feed, board] = await Promise.all([feedFor(viewerId, memberIds), weeklyXpBoard(viewerId, memberIds, now, timeZone)]);
  return {
    id: squad.id,
    name: squad.name,
    myRole: me.role,
    inviteCode: squad.inviteCode,
    members: squad.members.map((m) => ({ username: m.user.username, role: m.role, isMe: m.userId === viewerId })),
    feed,
    board,
  };
}

/** Leaving as owner hands the squad to the longest-standing member, or deletes it if you were alone. */
export async function leaveSquad(userId: string, squadId: string) {
  await db.$transaction(async (tx) => {
    const me = await tx.squadMember.findUnique({ where: { squadId_userId: { squadId, userId } } });
    if (!me) throw new SocialError("Not a member", 404);
    await tx.squadMember.delete({ where: { id: me.id } });
    if (me.role !== "OWNER") return;
    const next = await tx.squadMember.findFirst({ where: { squadId }, orderBy: { joinedAt: "asc" } });
    if (!next) {
      await tx.squad.delete({ where: { id: squadId } });
      return;
    }
    await tx.squadMember.update({ where: { id: next.id }, data: { role: "OWNER" } });
    await tx.squad.update({ where: { id: squadId }, data: { ownerId: next.userId } });
  });
}

async function requireOwner(userId: string, squadId: string) {
  const me = await membership(userId, squadId);
  if (!me || me.role !== "OWNER") throw new SocialError("Only the squad owner can do that", 403);
}

export async function removeSquadMember(ownerId: string, squadId: string, username: string) {
  await requireOwner(ownerId, squadId);
  const user = await db.user.findUnique({ where: { username }, select: { id: true } });
  if (!user || user.id === ownerId) throw new SocialError("Member not found", 404);
  const { count } = await db.squadMember.deleteMany({ where: { squadId, userId: user.id } });
  if (count === 0) throw new SocialError("Member not found", 404);
}

export async function resetSquadInvite(ownerId: string, squadId: string) {
  await requireOwner(ownerId, squadId);
  return (await db.squad.update({ where: { id: squadId }, data: { inviteCode: newCode() }, select: { inviteCode: true } })).inviteCode;
}

export async function deleteSquad(ownerId: string, squadId: string) {
  await requireOwner(ownerId, squadId);
  await db.squad.delete({ where: { id: squadId } });
}

// ── Sharing switches ─────────────────────────────────────────────────

export const SHARING_FIELDS = ["shareWorkouts", "sharePRs", "shareLevelUps", "shareAchievements", "shareLeaderboard"] as const;
export type SharingSettings = Record<(typeof SHARING_FIELDS)[number], boolean>;

export async function getSharingSettings(userId: string): Promise<SharingSettings> {
  return db.user.findUniqueOrThrow({
    where: { id: userId },
    select: { shareWorkouts: true, sharePRs: true, shareLevelUps: true, shareAchievements: true, shareLeaderboard: true },
  });
}

export async function updateSharingSettings(userId: string, patch: Partial<SharingSettings>) {
  const data = Object.fromEntries(Object.entries(patch).filter(([k, v]) => (SHARING_FIELDS as readonly string[]).includes(k) && typeof v === "boolean"));
  return db.user.update({
    where: { id: userId },
    data,
    select: { shareWorkouts: true, sharePRs: true, shareLevelUps: true, shareAchievements: true, shareLeaderboard: true },
  });
}
