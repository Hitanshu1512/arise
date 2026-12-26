import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getUserTimezone } from "@/services/characterService";
import { listLibraryWorkouts } from "@/services/libraryService";
import { listTimeZones } from "@/lib/datetime";
import { WelcomeFlow } from "@/components/welcome/WelcomeFlow";
import { TimezoneSelect } from "@/components/profile/TimezoneSelect";
import { LibraryWorkoutCard } from "@/components/library/LibraryWorkoutCard";

// Starter picks for a brand-new user: easiest first.
const WELCOME_PICKS = ["first-steps", "full-body-basics", "engine-builder"];

export default async function WelcomePage() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return null;

  const [timeZone, library] = await Promise.all([getUserTimezone(userId), listLibraryWorkouts()]);
  const picks = WELCOME_PICKS.flatMap((key) => library.filter((w) => w.key === key));

  return (
    <WelcomeFlow
      timezoneStep={<TimezoneSelect current={timeZone} options={listTimeZones(timeZone)} />}
      workoutStep={
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {picks.map((workout) => (
            <li key={workout.key}>
              <LibraryWorkoutCard workout={workout} buttonLabel="Choose this" />
            </li>
          ))}
        </ul>
      }
    />
  );
}
