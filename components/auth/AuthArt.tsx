import { RANKS } from "@/components/ascension/rank";
import { RankEmblem } from "@/components/landing/RankEmblem";
import { HeroParticles } from "@/components/landing/HeroParticles";
import { BrandMark } from "@/components/nav/BrandMark";
import { APP_NAME, APP_TAGLINE } from "@/lib/brand";
import Link from "next/link";

// Left half of the sign-in and sign-up pages: the brand, the tagline and the
// six rank crests on slowly turning orbits, over rising motes of light.
export function AuthArt() {
  return (
    <div className="relative hidden overflow-hidden border-r border-white/[0.06] lg:flex lg:flex-col lg:justify-between lg:p-12">
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(70%_60%_at_30%_20%,rgba(124,92,255,0.22),transparent_70%),radial-gradient(60%_50%_at_80%_100%,rgba(232,176,75,0.12),transparent_70%)]" />
      <div aria-hidden="true" className="absolute inset-0">
        <HeroParticles />
      </div>

      <Link href="/" className="relative flex items-center gap-3 self-start">
        <BrandMark size={32} />
        <span className="font-display text-display-md tracking-wide text-mist-100">{APP_NAME}</span>
      </Link>

      <div className="relative mx-auto my-10 aspect-square w-full max-w-[420px]">
        <svg aria-hidden="true" viewBox="0 0 400 400" className="absolute inset-0 h-full w-full">
          <g className="auth-orbit">
            <circle cx="200" cy="200" r="180" fill="none" stroke="#7C5CFF" strokeOpacity="0.25" strokeDasharray="2 10" />
            <circle cx="200" cy="20" r="4" fill="#E8B04B" />
          </g>
          <g className="auth-orbit-reverse">
            <circle cx="200" cy="200" r="128" fill="none" stroke="#38BDF8" strokeOpacity="0.18" strokeDasharray="36 14" />
          </g>
        </svg>
        {RANKS.map((rank, i) => {
          const angle = (-90 + i * 60) * (Math.PI / 180);
          const x = 50 + 45 * Math.cos(angle);
          const y = 50 + 45 * Math.sin(angle);
          return (
            <div key={rank.key} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${x}%`, top: `${y}%` }}>
              <div style={{ filter: `drop-shadow(0 0 14px ${rank.color}55)` }}>
                <RankEmblem rank={rank.key} color={rank.color} size={64} />
              </div>
            </div>
          );
        })}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-data text-caption tracking-[0.2em] text-mist-400">E → S</span>
          <span className="mt-1 font-display text-2xl text-mist-100">Six ranks</span>
        </div>
      </div>

      <div className="relative">
        <p className="text-sheen font-display text-[2.6rem] font-semibold leading-[1.05]">{APP_TAGLINE}</p>
        <p className="mt-3 max-w-[40ch] font-body text-body-md text-mist-400">
          Every set you log earns XP. Level up, grow four stats and climb from E-Rank to S-Rank.
        </p>
      </div>
    </div>
  );
}
