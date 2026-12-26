import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { Button } from "@/components/ui/button";

// Minimal landing page — redirects signed-in users straight to their
// dashboard. A real marketing page is out of scope for Phase 1.
export default async function HomePage() {
  const session = await getServerSession(authOptions);
  if (session?.user) {
    redirect("/dashboard");
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-void-950 px-4 text-center">
      <h1 className="font-display text-display-xl text-mist-100">ARISE</h1>
      <p className="max-w-sm font-body text-body-md text-mist-400">
        Your fitness progression system. Log workouts, level up, track your ascent.
      </p>
      <div className="flex gap-3">
        <Link href="/signup">
          <Button>Get started</Button>
        </Link>
        <Link href="/login">
          <Button variant="secondary">Sign in</Button>
        </Link>
      </div>
    </div>
  );
}
