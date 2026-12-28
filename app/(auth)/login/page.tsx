"use client";

import { APP_NAME } from "@/lib/brand";
import { useState, type FormEvent } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ErrorMessage } from "@/components/shared/ErrorMessage";
import { Field } from "@/components/ui/field";
import { BrandMark } from "@/components/nav/BrandMark";
import Link from "next/link";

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
    <div>
      <div className="mb-8 lg:hidden">
        <Link href="/" className="inline-flex items-center gap-2">
          <BrandMark size={28} />
          <span className="font-display text-xl tracking-wide text-mist-100">{APP_NAME}</span>
        </Link>
      </div>
      <h1 className="text-sheen font-display text-display-lg font-semibold">Welcome back</h1>
      <p className="mb-8 mt-2 font-body text-base text-mist-400">Sign in to {APP_NAME} and pick up where you left off.</p>
      <Card spotlight={false} className="p-6 md:p-8">
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <Field label="Email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <Field label="Password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          {error && <ErrorMessage message={error} />}
          <Button type="submit" size="lg" disabled={isSubmitting}>
            {isSubmitting ? "Signing in..." : "Sign in"}
          </Button>
        </form>
      </Card>
      <p className="mt-6 text-center font-body text-body-sm text-mist-400">
        New here?{" "}
        <Link href="/signup" className="font-medium text-ion-500 hover:underline">
          Create your character
        </Link>
      </p>
    </div>
  );
}
