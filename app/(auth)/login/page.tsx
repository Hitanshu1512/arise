"use client";

import { APP_NAME } from "@/lib/brand";
import { useState, type FormEvent } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ErrorMessage } from "@/components/shared/ErrorMessage";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const result = await signIn("credentials", { email, password, redirect: false });

    setIsSubmitting(false);

    if (result?.error) {
      setError("Incorrect email or password.");
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-void-950 px-4">
      <Card className="w-full max-w-sm">
        <h1 className="mb-6 font-display text-display-md text-mist-100">Sign in to {APP_NAME}</h1>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="email" className="font-body text-caption text-mist-400">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="rounded-button border border-void-700 bg-void-950 px-3 py-2 font-body text-body-md text-mist-100 focus:border-ion-500 focus:outline-none"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="password" className="font-body text-caption text-mist-400">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="rounded-button border border-void-700 bg-void-950 px-3 py-2 font-body text-body-md text-mist-100 focus:border-ion-500 focus:outline-none"
            />
          </div>
          {error && <ErrorMessage message={error} />}
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Signing in..." : "Sign in"}
          </Button>
        </form>
        <p className="mt-4 text-center font-body text-body-sm text-mist-400">
          No account?{" "}
          <a href="/signup" className="text-ion-500">
            Create one
          </a>
        </p>
      </Card>
    </div>
  );
}
