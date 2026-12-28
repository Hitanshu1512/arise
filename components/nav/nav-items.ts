// Single source of truth for nav items — used by both Sidebar (desktop) and
// MobileNav (bottom tabs) so the two never drift out of sync (design doc §15).
// The bottom tab bar holds 5 items at most, so items with mobile: false are
// desktop-only; on phones they're reached from Dashboard, Workouts and Profile.
export const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", mobile: true },
  { href: "/workouts", label: "Workouts", mobile: true },
  { href: "/exercises", label: "Exercises", mobile: false },
  { href: "/skills", label: "Skills", mobile: false },
  { href: "/quests", label: "Quests", mobile: true },
  { href: "/social", label: "Social", mobile: true },
  { href: "/articles", label: "Articles", mobile: false },
  { href: "/profile", label: "Profile", mobile: true },
] as const;

export const MOBILE_NAV_ITEMS = NAV_ITEMS.filter((item) => item.mobile);
