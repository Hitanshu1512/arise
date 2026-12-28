import { cookies } from "next/headers";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { IconSettings } from "@/components/ui/icons";
import { DeviceSettings } from "@/components/settings/DeviceSettings";
import { UnitSetting } from "@/components/settings/UnitSetting";
import { TimezoneSelect } from "@/components/profile/TimezoneSelect";
import { SharingSettings } from "@/components/profile/SharingSettings";
import { InstallAppButton } from "@/components/profile/InstallAppButton";
import { SignOutButton } from "@/components/shared/SignOutButton";
import { getSharingSettings } from "@/services/socialService";
import { DEFAULT_TIMEZONE, listTimeZones } from "@/lib/datetime";
import { PREFS_COOKIE, parsePrefs } from "@/lib/prefs";

export const dynamic = "force-dynamic";

function Section({ id, title, note, children }: { id?: string; title: string; note: string; children: React.ReactNode }) {
  return (
    <Card id={id} spotlight={false} className="scroll-mt-24">
      <h2 className="font-display text-xl text-mist-100">{title}</h2>
      <p className="mb-2 mt-1 font-body text-body-sm text-mist-400">{note}</p>
      {children}
    </Card>
  );
}

export default async function SettingsPage() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return null;

  const [user, sharing] = await Promise.all([
    db.user.findUnique({ where: { id: userId }, select: { timezone: true, weightUnit: true, email: true } }),
    getSharingSettings(userId),
  ]);
  const timeZone = user?.timezone || DEFAULT_TIMEZONE;
  const prefs = parsePrefs(cookies().get(PREFS_COOKIE)?.value);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <PageHeader icon={<IconSettings size={24} />} title="Settings" subtitle="How the app looks and behaves, and what others can see." />

      <Section title="Display" note="Saved on this device only.">
        <DeviceSettings initial={prefs} />
      </Section>

      <Section title="Units" note="Applies on every device. Changing it never alters your logged weights.">
        <div className="py-2">
          <UnitSetting initial={user?.weightUnit ?? "KG"} />
        </div>
      </Section>

      <Section title="Time" note="Decides which day a workout counts for and when quests reset.">
        <div className="py-2">
          <TimezoneSelect current={timeZone} options={listTimeZones(timeZone)} />
        </div>
      </Section>

      <Section id="sharing" title="What friends and squads can see" note="Your profile is visible to friends only. Each switch also applies to past activity.">
        <SharingSettings initial={sharing} />
      </Section>

      <Section title="Account" note={user?.email ?? ""}>
        <div className="flex flex-wrap items-center gap-3 py-2">
          <InstallAppButton />
          <SignOutButton />
        </div>
      </Section>
    </div>
  );
}
