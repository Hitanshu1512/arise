"use client";

import { useState, type FormEvent } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ErrorMessage } from "@/components/shared/ErrorMessage";

export default function SignupPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const res = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, username, password }),
    });

    if (!res.ok) {
      const data = await res.json();
      const message =
        typeof data.error === "string"
          ? data.error
          : Object.values(data.error ?? {}).flat().join(" ") || "Something went wrong. Try again.";
      setError(message);
      setIsSubmitting(false);
      return;
    }

    // Signup succeeded — sign the user in immediately rather than making
    // them re-enter credentials on a separate login screen.
    const result = await signIn("credentials", { email, password, redirect: false });
    setIsSubmitting(false);

    if (result?.error) {
      router.push("/login");
      return;
    }

    // New accounts start with the short welcome guide.
    router.push("/welcome");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-void-950 px-4">
      <Card className="w-full max-w-sm">
        <h1 className="mb-6 font-display text-display-md text-mist-100">Create your character</h1>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="username" className="font-body text-caption text-mist-400">
              Username
            </label>
            <input
              id="username"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="rounded-button border border-void-700 bg-void-950 px-3 py-2 font-body text-body-md text-mist-100 focus:border-ion-500 focus:outline-none"
            />
          </div>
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
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="rounded-button border border-void-700 bg-void-950 px-3 py-2 font-body text-body-md text-mist-100 focus:border-ion-500 focus:outline-none"
            />
          </div>
          {error && <ErrorMessage message={error} />}
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Creating..." : "Create account"}
          </Button>
        </form>
        <p className="mt-4 text-center font-body text-body-sm text-mist-400">
          Already have an account?{" "}
          <a href="/login" className="text-ion-500">
            Sign in
          </a>
        </p>
      </Card>
    </div>
  );
}
