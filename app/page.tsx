import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { APP_NAME } from "@/lib/brand";
import { RANKS } from "@/components/ascension/rank";
import { LevelUpDemo } from "@/components/landing/LevelUpDemo";

// Public landing page. Signed-in users go straight to their dashboard.
export default async function HomePage() {
  const session = await getServerSession(authOptions);
  if (session?.user) redirect("/dashboard");

  return (
    <div className="min-h-screen bg-void-950 text-mist-100">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <span className="font-display text-display-md tracking-wide">{APP_NAME}</span>
        <Link
          href="/login"
          className="rounded-button px-3 py-2 font-body text-body-sm text-mist-400 hover:text-mist-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ion-500"
        >
          Sign in
        </Link>
      </header>

      <main>
        {/* Hero: the claim on the left, the proof on the right — press the button and watch it happen. */}
        <section className="relative overflow-hidden">
          <RingBackdrop />
          <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-6 pb-20 pt-8 md:grid-cols-[1.1fr_1fr] md:pt-16">
            <div className="flex flex-col gap-6">
              <h1 className="max-w-[15ch] font-display [text-wrap:balance] text-[2.75rem] leading-[1.02] md:text-[4.25rem]">
                Every set you log moves you up a level.
              </h1>
              <p className="max-w-[46ch] font-body text-body-md text-mist-400 md:text-lg">
                {APP_NAME} turns your workouts into XP, levels and ranks. Log sets as you train, watch four stats grow,
                and climb from E-Rank to S-Rank. Free, in your browser.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/signup"
                  className="inline-flex h-12 items-center rounded-button bg-gold-500 px-6 font-body font-semibold text-void-950 hover:bg-gold-500/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ion-500"
                >
                  Create your character
                </Link>
                <Link
                  href="/login"
                  className="inline-flex h-12 items-center rounded-button border border-void-700 px-6 font-body font-semibold text-mist-100 hover:border-mist-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ion-500"
                >
                  Sign in
                </Link>
              </div>
            </div>
            <LevelUpDemo />
          </div>
        </section>

        {/* A real sequence, so it is numbered. */}
        <section className="mx-auto max-w-6xl px-6 py-16">
          <h2 className="mb-10 font-display text-display-lg [text-wrap:balance]">From a set to a rank</h2>
          <ol className="grid gap-10 md:grid-cols-3">
            {[
              ["Log the set", "Enter weight and reps as you train. Tick it done when it's done."],
              ["Earn XP", "Each set earns 5 XP, plus more for heavier and harder work. Finishing the session adds 25."],
              ["Level up, rank up", "Levels get gradually longer. Reach level 10 for D-Rank, and keep going to S-Rank at 75."],
            ].map(([title, body], i) => (
              <li key={title} className="flex gap-4">
                <span className="font-display text-[2.5rem] leading-none text-gold-500">{i + 1}</span>
                <div>
                  <h3 className="mb-1 font-display text-display-md">{title}</h3>
                  <p className="max-w-[36ch] font-body text-body-md text-mist-400">{body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* The rank ladder, straight from the app's rank table. */}
        <section className="border-y border-void-700 bg-void-900">
          <div className="mx-auto max-w-6xl px-6 py-14">
            <h2 className="mb-8 font-display text-display-lg">Six ranks</h2>
            <ol className="grid grid-cols-3 gap-y-8 md:grid-cols-6">
              {RANKS.map((rank) => (
                <li key={rank.key} className="flex flex-col gap-1 border-l-2 pl-4" style={{ borderColor: rank.color }}>
                  <span className="font-display text-[3rem] leading-none" style={{ color: rank.color }}>
                    {rank.key}
                  </span>
                  <span className="font-body text-body-sm text-mist-400">from level {rank.minLevel}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-6 py-16">
          <h2 className="mb-10 font-display text-display-lg [text-wrap:balance]">What keeps you coming back</h2>
          <dl className="grid gap-x-16 gap-y-8 md:grid-cols-2">
            {[
              ["Daily quests", "Three small goals that reset at your midnight: show up, beat a record, loosen up."],
              ["Weekly quests", "Bigger goals for the week, like three workouts or a seven-day streak."],
              ["Skill trees", "Every level gives a skill point. Spend them on four paths for XP bonuses and titles."],
              ["Personal records", "Your best weight, reps, volume and estimated max are tracked for every lift."],
              ["Streaks and achievements", "Train on consecutive days to build a streak. Milestones unlock achievements."],
              ["Starter workouts", "Seven ready-made workouts, graded E to A, if you'd rather not build your own."],
            ].map(([term, desc]) => (
              <div key={term} className="border-t border-void-700 pt-4">
                <dt className="mb-1 font-display text-display-md">{term}</dt>
                <dd className="max-w-[48ch] font-body text-body-md text-mist-400">{desc}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="mx-auto max-w-6xl px-6 pb-20">
          <div className="flex flex-col items-start gap-6 rounded-[28px] border border-void-700 p-8 md:flex-row md:items-center md:justify-between md:p-12">
            <div>
              <h2 className="mb-2 font-display text-display-lg [text-wrap:balance]">Your first quest: one workout.</h2>
              <p className="max-w-[52ch] font-body text-body-md text-mist-400">
                Works on your phone too. Add it to your home screen and it opens like an app — no app store needed.
              </p>
            </div>
            <Link
              href="/signup"
              className="inline-flex h-12 shrink-0 items-center rounded-button bg-gold-500 px-6 font-body font-semibold text-void-950 hover:bg-gold-500/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ion-500"
            >
              Create your character
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-void-700">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 py-8 font-body text-body-sm text-mist-400 md:flex-row md:justify-between">
          <span>© {new Date().getFullYear()} {APP_NAME}</span>
          <span>Built for people who like watching numbers go up.</span>
        </div>
      </footer>
    </div>
  );
}

// Faint concentric rings behind the hero, echoing the ascension ring. Decorative only.
function RingBackdrop() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute -right-48 top-1/2 hidden h-[900px] w-[900px] -translate-y-1/2 md:block"
      viewBox="0 0 900 900"
      fill="none"
    >
      {[440, 360, 280, 200].map((r, i) => (
        <circle key={r} cx="450" cy="450" r={r} stroke="#7C5CFF" strokeOpacity={0.05 + i * 0.03} strokeWidth="1.5" />
      ))}
      <path d="M450 10 A440 440 0 0 1 890 450" stroke="#E8B04B" strokeOpacity="0.25" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
