import { z } from "zod";

// Server-side validation for signup — enforced in the API route, never trusted
// from the client alone (per the architectural rules in the design doc).
/** One canonical form for every email the app stores or looks up, so
 * "Alice@Example.com" and "alice@example.com" are the same account. */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export const signUpSchema = z.object({
  email: z.string().transform(normalizeEmail).pipe(z.string().email("Enter a valid email address")),
  username: z
    .string()
    .min(3, "Username must be at least 3 characters")
    .max(24, "Username must be 24 characters or fewer")
    .regex(/^[a-zA-Z0-9_]+$/, "Username can only contain letters, numbers, and underscores"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export type SignUpInput = z.infer<typeof signUpSchema>;
