import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { findUserByInviteCode, relationshipBetween } from "@/services/socialService";
import { AddFriendButton } from "@/components/social/AddFriendButton";

export const dynamic = "force-dynamic";

// A friend-invite link. Opening it shows whose link it is; the request is
// only sent when you press the button.
export default async function InvitePage({ params }: { params: { code: string } }) {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return null;
  const owner = await findUserByInviteCode(params.code);
  if (!owner) {
    return (
      <div className="glass mx-auto mt-6 flex max-w-md flex-col gap-3 rounded-[20px] p-8 text-center">
        <h1 className="text-sheen font-display text-display-lg font-semibold">Link not valid</h1>
        <p className="font-body text-body-md text-mist-400">This invite link was replaced or doesn&apos;t exist. Ask for a new one.</p>
        <Link href="/social/friends" className="text-ion-500 hover:underline">
          Go to Friends
        </Link>
      </div>
    );
  }
  if (owner.id === userId) redirect("/social/friends");
  const rel = await relationshipBetween(userId, owner.id);

  return (
    <div className="glass mx-auto mt-6 flex max-w-md flex-col gap-5 rounded-[20px] p-8">
      <p className="font-body text-body-sm text-mist-400">Friend invite from</p>
      <h1 className="text-sheen font-display text-display-lg font-semibold">{owner.username}</h1>
      <p className="font-body text-body-md text-mist-400">
        Friends see each other&apos;s level, rank and the activity each of you chooses to share.
      </p>
      {rel.state === "friends" ? (
        <Link href={`/u/${encodeURIComponent(owner.username)}`} className="text-ion-500 hover:underline">
          You&apos;re already friends — view profile
        </Link>
      ) : rel.state === "request_sent" ? (
        <p className="font-body text-body-md text-mist-100">Request already sent.</p>
      ) : (
        <AddFriendButton inviteCode={params.code} label={rel.state === "request_received" ? "Accept their request" : "Send friend request"} />
      )}
    </div>
  );
}
