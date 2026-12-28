import { getRankForLevel } from "@/components/ascension/rank";

// A person's initial in a ring coloured by their rank (no photos).
export function Avatar({ username, level, size = 40 }: { username: string; level?: number; size?: number }) {
  const color = level != null ? getRankForLevel(level).color : "#7C5CFF";
  return (
    <span
      aria-hidden="true"
      className="flex shrink-0 items-center justify-center rounded-full border-2 font-display font-semibold"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.42,
        color,
        borderColor: `${color}99`,
        background: `radial-gradient(circle at 35% 30%, ${color}33, rgba(10,14,26,0.9) 70%)`,
        boxShadow: `0 0 16px -6px ${color}`,
      }}
    >
      {username.charAt(0).toUpperCase()}
    </span>
  );
}
