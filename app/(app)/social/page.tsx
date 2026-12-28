import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getFeed, LIMITS } from "@/services/socialService";
import { SocialTabs } from "@/components/social/SocialTabs";
import { FeedWithMore } from "@/components/social/FeedWithMore";

export const dynamic = "force-dynamic";

export default async function FeedPage() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return null;
  const items = await getFeed(userId);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-display-lg text-mist-100">Social</h1>
        <p className="font-body text-body-sm text-mist-400">
          Your activity, plus what friends and squad-mates share. Choose what you share on your{" "}
          <Link href="/profile#sharing" className="text-ion-500 hover:underline">
            profile
          </Link>
          .
        </p>
      </div>
      <SocialTabs />
      <FeedWithMore initial={JSON.parse(JSON.stringify(items))} pageSize={LIMITS.FEED_PAGE} />
    </div>
  );
}
