import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getSkillOverview } from "@/services/skillService";
import { ErrorMessage } from "@/components/shared/ErrorMessage";
import { EmptyState } from "@/components/shared/EmptyState";
import { SkillNodeCard } from "@/components/skills/SkillNodeCard";
import { TitleSelect } from "@/components/skills/TitleSelect";
import { SKILL_CONFIG } from "@/config/progression";
import { PageHeader } from "@/components/ui/page-header";
import { ProgressBar } from "@/components/ui/progress";
import { IconTree } from "@/components/ui/icons";
import { statColor } from "@/config/stat-colors";

// Skill Trees (Phase 7): one tree per core stat. Training raises the stat,
// levelling up earns skill points, and spending points unlocks nodes and
// their titles. The rules are in services/skillEngine.ts; this page only
// shows what they decided.
export default async function SkillsPage() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return null;

  const overview = await getSkillOverview(userId);
  if (!overview) return <ErrorMessage message="No character profile found for this account." />;

  const nodeNames: Record<string, string> = Object.fromEntries(
    overview.trees.flatMap((t) => t.nodes.map((n) => [n.key, n.name] as const))
  );

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        icon={<IconTree size={24} />}
        title="Skill Trees"
        subtitle={`Earn ${SKILL_CONFIG.POINTS_PER_LEVEL} skill point per level. Each skill gives a title and bonus workout XP for its stat.`}
      />
      <div className="-mt-4 flex flex-wrap items-end gap-4">
        <div className="flex items-end gap-4">
          <div className="glass rounded-card !border-gold-500/40 px-5 py-3 text-center shadow-[0_0_28px_-12px_rgba(232,176,75,0.7)]">
            <p className="font-body text-sm font-medium text-mist-400">Skill points</p>
            <p className="font-data text-data-lg text-gold-500" data-testid="skill-points">
              {overview.pointsAvailable}
            </p>
          </div>
          <div className="min-w-[12rem]">
            <TitleSelect current={overview.currentTitle} options={overview.equippableTitles} />
          </div>
        </div>
      </div>

      {overview.trees.length === 0 ? (
        <EmptyState title="No skill trees yet" description="Run the database seed to add the skill trees." />
      ) : (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          {overview.trees.map((tree) => {
            const tiers = [...new Set(tree.nodes.map((n) => n.tier))].sort((a, b) => a - b);
            const color = statColor(tree.statName);
            return (
              <section key={tree.key} className="glass relative overflow-hidden rounded-[20px] p-5" data-tree={tree.key}>
                <div aria-hidden="true" className="absolute -left-16 -top-16 h-48 w-48 rounded-full opacity-25 blur-3xl" style={{ background: color }} />
                <div className="relative mb-4 flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-display text-2xl" style={{ color }}>{tree.name}</h2>
                    <p className="font-body text-body-sm text-mist-400">{tree.description}</p>
                  </div>
                  <div className="shrink-0 whitespace-nowrap text-right">
                    <p className="font-data text-caption text-mist-400">
                      {tree.statName} {tree.statValue}
                    </p>
                    <p className="font-data text-caption text-mist-400">
                      {tree.unlockedCount} / {tree.nodes.length} skills
                    </p>
                    <p className={tree.xpBonusPercent > 0 ? "font-data text-caption text-ion-500" : "font-data text-caption text-mist-600"} data-testid="tree-xp-bonus">
                      XP bonus +{tree.xpBonusPercent}%
                    </p>
                  </div>
                </div>

                <ProgressBar className="relative mb-5 h-1.5" value={tree.unlockedCount} max={Math.max(tree.nodes.length, 1)} color={color} label={`${tree.name} skills unlocked`} />
                <div className="relative flex flex-col items-stretch">
                  {tiers.map((tier, i) => {
                    const nodes = tree.nodes.filter((n) => n.tier === tier);
                    return (
                      <div key={tier} className="flex flex-col items-stretch">
                        {i > 0 && <div className="mx-auto h-5 w-0.5 rounded-full" style={{ background: `linear-gradient(${color}, transparent)`, boxShadow: `0 0 8px ${color}` }} aria-hidden />}
                        <div className={nodes.length > 1 ? "grid grid-cols-1 gap-3 sm:grid-cols-2" : "mx-auto w-full sm:max-w-sm"}>
                          {nodes.map((node) => (
                            <SkillNodeCard
                              key={node.key}
                              nodeKey={node.key}
                              name={node.name}
                              description={node.description}
                              cost={node.cost}
                              titleReward={node.titleReward}
                              xpBonusPercent={node.xpBonusPercent}
                              status={node.status}
                              blockers={node.blockers}
                              statName={tree.statName}
                              nodeNames={nodeNames}
                            />
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
