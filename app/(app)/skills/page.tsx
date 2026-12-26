import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getSkillOverview } from "@/services/skillService";
import { ErrorMessage } from "@/components/shared/ErrorMessage";
import { EmptyState } from "@/components/shared/EmptyState";
import { SkillNodeCard } from "@/components/skills/SkillNodeCard";
import { TitleSelect } from "@/components/skills/TitleSelect";
import { SKILL_CONFIG } from "@/config/progression";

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
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-display-lg text-mist-100">Skill Trees</h1>
          <p className="font-body text-body-sm text-mist-400">
            Earn {SKILL_CONFIG.POINTS_PER_LEVEL} skill point per level. Each skill gives a title and bonus workout XP for its stat.
          </p>
        </div>
        <div className="flex items-end gap-4">
          <div className="rounded-card border border-gold-500/40 bg-void-900 px-4 py-2 text-center">
            <p className="font-body text-caption uppercase tracking-wide text-mist-400">Skill points</p>
            <p className="font-data text-data-md text-gold-500" data-testid="skill-points">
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
            return (
              <section key={tree.key} className="rounded-card border border-void-700 bg-void-950 p-4" data-tree={tree.key}>
                <div className="mb-4 flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-display text-display-md text-mist-100">{tree.name}</h2>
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

                <div className="flex flex-col items-stretch">
                  {tiers.map((tier, i) => {
                    const nodes = tree.nodes.filter((n) => n.tier === tier);
                    return (
                      <div key={tier} className="flex flex-col items-stretch">
                        {i > 0 && <div className="mx-auto h-4 w-px bg-void-700" aria-hidden />}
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
