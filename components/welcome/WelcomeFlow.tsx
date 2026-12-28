"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SystemLine } from "@/components/shared/SystemLine";

// Three short steps shown once after signup (and reachable from the dashboard
// until the first workout): how the game works, your timezone, first workout.
export function WelcomeFlow({ timezoneStep, workoutStep }: { timezoneStep: ReactNode; workoutStep: ReactNode }) {
  const [step, setStep] = useState(0);
  const steps = [
    {
      message: { kicker: "Welcome", line: "Your training is about to count for something." },
      body: (
        <ul className="flex flex-col gap-3 font-body text-body-md text-mist-100">
          <li>
            <span className="text-gold-500">XP and levels.</span> Every set you finish earns XP. Enough XP and you level
            up; every few levels you reach a new rank.
          </li>
          <li>
            <span className="text-ion-500">Stats.</span> Exercises build Strength, Endurance, Agility and Vitality,
            depending on what you train.
          </li>
          <li>
            <span className="text-verdant-500">Quests and streaks.</span> Daily and weekly quests give bonus XP. Train
            on consecutive days to grow your streak.
          </li>
        </ul>
      ),
    },
    {
      message: { kicker: "Step 2 of 3", line: "Check your timezone." },
      body: (
<div className="flex flex-col gap-3">{timezoneStep}</div>
      ),
    },
    {
      message: { kicker: "Step 3 of 3", line: "Pick your first workout." },
      body: workoutStep,
    },
  ];
  const current = steps[step]!;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6" data-testid="welcome-step" data-step={step + 1}>
      <div className="flex flex-col gap-3">
        <div className="flex gap-1.5" aria-hidden="true">
          {steps.map((_, i) => (
            <span
              key={i}
              className={`h-1.5 flex-1 rounded-full transition-colors ${i <= step ? "bg-gold-500 shadow-[0_0_10px_-2px_rgba(232,176,75,0.9)]" : "bg-white/[0.07]"}`}
            />
          ))}
        </div>
        <SystemLine message={current.message} />
      </div>
      <div className="glass rounded-[20px] p-6 md:p-8">{current.body}</div>
      <div className="flex items-center justify-between gap-3">
        {step > 0 ? (
          <Button variant="ghost" size="sm" onClick={() => setStep(step - 1)}>
            ← Back
          </Button>
        ) : (
          <Link href="/dashboard" className="font-body text-body-sm text-mist-400 hover:text-mist-100">
            Skip
          </Link>
        )}
        {step < steps.length - 1 ? (
          <Button size="sm" onClick={() => setStep(step + 1)}>
            Next →
          </Button>
        ) : (
          <Link href="/workouts/new" className="font-body text-body-sm text-mist-400 hover:text-mist-100">
            I&apos;d rather build my own →
          </Link>
        )}
      </div>
    </div>
  );
}
