import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { APP_NAME, APP_TAGLINE } from "@/lib/brand";
import { LevelUpDemo } from "@/components/landing/LevelUpDemo";
import { HeroParticles } from "@/components/landing/HeroParticles";
import { HeroToasts } from "@/components/landing/HeroToasts";
import { Ticker } from "@/components/landing/Ticker";
import { ClimbSection } from "@/components/landing/ClimbSection";
import { RankLadder } from "@/components/landing/RankLadder";
import { FeatureShowcase } from "@/components/landing/FeatureShowcase";
import styles from "@/components/landing/landing.module.css";

const primaryCta =
  "inline-flex h-12 items-center rounded-button bg-gold-500 px-6 font-body font-semibold text-void-950 shadow-[0_0_32px_rgba(232,176,75,0.35)] transition-shadow hover:shadow-[0_0_44px_rgba(232,176,75,0.55)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ion-500";
const secondaryCta =
  "inline-flex h-12 items-center rounded-button border border-void-700 bg-void-950/60 px-6 font-body font-semibold text-mist-100 backdrop-blur hover:border-mist-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ion-500";

// Public landing page. Signed-in users go straight to their dashboard.
export default async function HomePage() {
  const session = await getServerSession(authOptions);
  if (session?.user) redirect("/dashboard");

  return (
    <div className="min-h-screen overflow-x-hidden bg-void-950 text-mist-100">
      {/* Hero: an animated scene, the claim on the left, the live proof on the right. */}
      <section className="relative isolate overflow-hidden">
        <div aria-hidden="true" className={`absolute inset-0 -z-10 ${styles.heroGlow}`} />
        <div aria-hidden="true" className={`-z-10 ${styles.gridFloor}`} />
        <div className="absolute inset-0 -z-10">
          <HeroParticles />
        </div>

        <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
          <span className="flex items-center gap-3 font-display text-display-md tracking-wide">
            <svg aria-hidden="true" width="28" height="28" viewBox="0 0 28 28">
              <circle cx="14" cy="14" r="11" fill="none" stroke="#1A2038" strokeWidth="3" />
              <path d="M14 3 A11 11 0 1 1 3.5 17" fill="none" stroke="#E8B04B" strokeWidth="3" strokeLinecap="round" />
              <path d="M9.5 16 L14 11.5 L18.5 16" fill="none" stroke="#7C5CFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {APP_NAME}
          </span>
          <Link href="/login" className="rounded-button px-3 py-2 font-body text-body-sm text-mist-400 hover:text-mist-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ion-500">
            Sign in
          </Link>
        </header>

        <div className="mx-auto grid max-w-6xl items-center gap-14 px-6 pb-24 pt-6 md:min-h-[78vh] md:grid-cols-[1.1fr_1fr] md:pt-10">
          <div className="flex flex-col gap-7">
            <h1 className={`max-w-[15ch] font-display text-[2.9rem] leading-[1.0] [text-wrap:balance] md:text-[4.6rem] ${styles.sheen}`}>
              {APP_TAGLINE}
            </h1>
            <p className="max-w-[46ch] font-body text-body-md text-mist-400 md:text-lg">
              Every set you log moves you up a level. {APP_NAME} turns your workouts into XP, levels and ranks. Log sets as you train, watch four stats grow, and
              climb from E-Rank to S-Rank. Free, in your browser.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/signup" className={primaryCta}>
                Create your character
              </Link>
              <Link href="/login" className={secondaryCta}>
                Sign in
              </Link>
            </div>
          </div>

          <div className="relative">
            <svg aria-hidden="true" viewBox="0 0 600 600" className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[150%] w-[150%] -translate-x-1/2 -translate-y-1/2">
              <g className={styles.orbit}>
                <circle cx="300" cy="300" r="280" fill="none" stroke="#7C5CFF" strokeOpacity="0.22" strokeDasharray="2 10" />
                <circle cx="300" cy="20" r="4" fill="#E8B04B" />
              </g>
              <g className={styles.orbitReverse}>
                <circle cx="300" cy="300" r="230" fill="none" stroke="#38BDF8" strokeOpacity="0.16" strokeDasharray="40 14" />
                <circle cx="530" cy="300" r="3" fill="#38BDF8" />
              </g>
              <circle cx="300" cy="300" r="180" fill="none" stroke="#E8B04B" strokeOpacity="0.08" strokeWidth="18" />
            </svg>
            <HeroToasts />
            <LevelUpDemo />
          </div>
        </div>
      </section>

      <Ticker />

      {/* A real sequence, so it is numbered. */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <h2 className="mb-10 font-display text-display-lg [text-wrap:balance]">From a set to a rank</h2>
        <ol className="grid gap-10 md:grid-cols-3">
          {[
            ["Log the set", "Enter weight and reps as you train. Tick it done when it's done."],
            ["Earn XP", "Each set earns 5 XP, plus more for heavier and harder work. Finishing the session adds 25."],
            ["Level up, rank up", "Levels get gradually longer. Reach level 10 for D-Rank, and keep going to S-Rank at 75."],
          ].map(([title, body], i) => (
            <li key={title} className="flex gap-4">
              <span className="font-display text-[2.75rem] leading-none text-gold-500 [text-shadow:0_0_24px_rgba(232,176,75,0.45)]">{i + 1}</span>
              <div>
                <h3 className="mb-1 font-display text-display-md">{title}</h3>
                <p className="max-w-[36ch] font-body text-body-md text-mist-400">{body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <ClimbSection />
      <RankLadder />
      <FeatureShowcase />

      <section className="relative mx-auto max-w-6xl px-6 pb-24">
        <div className="relative overflow-hidden rounded-[28px] border border-void-700 bg-void-900 p-8 md:p-14">
          <div aria-hidden="true" className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-ion-500/25 blur-[90px]" />
          <div aria-hidden="true" className="absolute -bottom-28 left-10 h-72 w-72 rounded-full bg-gold-500/15 blur-[90px]" />
          <div className="relative flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="mb-2 font-display text-display-lg [text-wrap:balance]">Your first quest: one workout.</h2>
              <p className="max-w-[52ch] font-body text-body-md text-mist-400">
                Works on your phone too. Add it to your home screen and it opens like an app, no app store needed.
              </p>
            </div>
            <Link href="/signup" className={`${primaryCta} shrink-0`}>
              Create your character
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-void-700">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 py-8 font-body text-body-sm text-mist-400 md:flex-row md:justify-between">
          <span>
            © {new Date().getFullYear()} {APP_NAME}
          </span>
          <span className="flex gap-6">
            <Link href="/articles" className="hover:text-mist-100">
              Articles
            </Link>
            <span>Built for people who like watching numbers go up.</span>
          </span>
        </div>
      </footer>
    </div>
  );
}
