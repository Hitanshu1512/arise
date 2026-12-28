// One colour per core stat, shared by the dashboard, profile and landing page.
export const STAT_COLORS: Record<string, string> = {
  Strength: "#E8B04B",
  Endurance: "#4ADE80",
  Agility: "#38BDF8",
  Vitality: "#FB3D71",
};

export function statColor(name: string): string {
  return STAT_COLORS[name] ?? "#7C5CFF";
}
