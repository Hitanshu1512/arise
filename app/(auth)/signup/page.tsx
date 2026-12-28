"use client";

import { useState, type FormEvent } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ErrorMessage } from "@/components/shared/ErrorMessage";
import { Field } from "@/components/ui/field";
import { BrandMark } from "@/components/nav/BrandMark";
import { APP_NAME } from "@/lib/brand";
import Link from "next/link";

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
    <div>
      <div className="mb-8 lg:hidden">
        <Link href="/" className="inline-flex items-center gap-2">
          <BrandMark size={28} />
          <span className="font-display text-xl tracking-wide text-mist-100">{APP_NAME}</span>
        </Link>
      </div>
      <h1 className="text-sheen font-display text-display-lg font-semibold">Create your character</h1>
      <p className="mb-8 mt-2 font-body text-base text-mist-400">Start at level 1, E-Rank. Your first workout gets you moving.</p>
      <Card spotlight={false} className="p-6 md:p-8">
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <Field label="Username" autoComplete="username" required value={username} onChange={(e) => setUsername(e.target.value)} hint="Friends find you by this name." />
          <Field label="Email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <Field label="Password" type="password" autoComplete="new-password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} hint="At least 8 characters." />
          {error && <ErrorMessage message={error} />}
          <Button type="submit" size="lg" disabled={isSubmitting}>
            {isSubmitting ? "Creating..." : "Create account"}
          </Button>
        </form>
      </Card>
      <p className="mt-6 text-center font-body text-body-sm text-mist-400">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-ion-500 hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
