import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getFeed, LIMITS } from "@/services/socialService";
import { SocialTabs } from "@/components/social/SocialTabs";
import { FeedWithMore } from "@/components/social/FeedWithMore";
import { PageHeader } from "@/components/ui/page-header";
import { IconUsers } from "@/components/ui/icons";

export const dynamic = "force-dynamic";

export default async function FeedPage() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return null;
  const items = await getFeed(userId);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        icon={<IconUsers size={24} />}
        title="Social"
        subtitle={
          <>
            Your activity, plus what friends and squad-mates share. Choose what you share in{" "}
            <Link href="/settings#sharing" className="text-ion-500 hover:underline">
              Settings
            </Link>
            .
          </>
        }
      />
      <SocialTabs />
      <FeedWithMore initial={JSON.parse(JSON.stringify(items))} pageSize={LIMITS.FEED_PAGE} />
    </div>
  );
}
