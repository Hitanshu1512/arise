import type { ReactNode } from "react";
import {
  IconBook,
  IconDashboard,
  IconDumbbell,
  IconList,
  IconTarget,
  IconTree,
  IconUser,
  IconUsers,
} from "@/components/ui/icons";

// Single source of truth for nav items — used by both Sidebar (desktop) and
// MobileNav (bottom tabs) so the two never drift out of sync.
// The bottom tab bar holds 5 items at most, so items with mobile: false are
// desktop-only; on phones they're reached from Dashboard, Workouts and Profile.
export interface NavItem {
  href: string;
  label: string;
  mobile: boolean;
  icon: (props: { size?: number }) => ReactNode;
}

export const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", mobile: true, icon: IconDashboard },
  { href: "/workouts", label: "Workouts", mobile: true, icon: IconDumbbell },
  { href: "/exercises", label: "Exercises", mobile: false, icon: IconList },
  { href: "/skills", label: "Skills", mobile: false, icon: IconTree },
  { href: "/quests", label: "Quests", mobile: true, icon: IconTarget },
  { href: "/social", label: "Social", mobile: true, icon: IconUsers },
  { href: "/articles", label: "Articles", mobile: false, icon: IconBook },
  { href: "/profile", label: "Profile", mobile: true, icon: IconUser },
];

export const MOBILE_NAV_ITEMS = NAV_ITEMS.filter((item) => item.mobile);

/** Pages that belong to a nav section even though their path differs. */
const SECTION_ALIASES: Record<string, string[]> = {
  "/social": ["/squads", "/u/", "/invite/"],
  "/profile": ["/records", "/achievements", "/history"],
  "/workouts": ["/sessions"],
};

export function isActive(pathname: string | null, href: string): boolean {
  if (!pathname) return false;
  if (pathname === href || pathname.startsWith(`${href}/`)) return true;
  return (SECTION_ALIASES[href] ?? []).some((p) => pathname.startsWith(p));
}
