import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { signUpSchema } from "@/lib/validation/auth";
import { createCharacterForUser } from "@/services/characterService";

function isUniqueConstraintError(err: unknown): boolean {
  return typeof err === "object" && err !== null && "code" in err && (err as { code?: string }).code === "P2002";
}

const DUPLICATE_ACCOUNT = { error: "An account with that email or username already exists" };

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = signUpSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  // `email` is already trimmed + lowercased by the schema.
  const { email, username, password } = parsed.data;

  // Case-insensitive so accounts created before emails were normalized
  // still block a case variant of the same address.
  const existing = await db.user.findFirst({
    where: { OR: [{ email: { equals: email, mode: "insensitive" } }, { username }] },
  });
  if (existing) {
    return NextResponse.json(DUPLICATE_ACCOUNT, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(password, 12);

  try {
    // User + character + starting stats are created atomically: if any part
    // fails, nothing is kept, so there are no half-initialized accounts.
    const user = await db.$transaction(async (tx) => {
      const created = await tx.user.create({ data: { email, username, passwordHash } });
      await createCharacterForUser(tx, created.id);
      return created;
    });

    return NextResponse.json({ id: user.id, email: user.email, username: user.username }, { status: 201 });
  } catch (err) {
    // Two signups for the same email/username racing past the check above:
    // the unique constraint rejects the second one.
    if (isUniqueConstraintError(err)) {
      return NextResponse.json(DUPLICATE_ACCOUNT, { status: 409 });
    }
    console.error("Signup failed", err);
    return NextResponse.json({ error: "We couldn't create your account right now. Please try again." }, { status: 500 });
  }
}
