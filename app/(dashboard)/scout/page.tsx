import { redirect } from "next/navigation";
import { SwipeDeck } from "@/components/swipe-deck";
import { getCurrentUser } from "@/lib/auth";
import { getPlayersWithMarket } from "@/lib/market";

export default async function ScoutPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const players = await getPlayersWithMarket(user.id);
  const unvoted = players.filter((player) => !player.userDecision);
  const votedCount = players.length - unvoted.length;

  return (
    <div className="grid gap-5">
      <header className="hidden md:block">
        <p className="text-xs font-black uppercase tracking-[0.26em] text-auction-gold">Scout room</p>
        <h1 className="mt-2 font-display text-4xl font-black text-white md:text-5xl">Make the call</h1>
      </header>
      <SwipeDeck initialPlayers={unvoted} initialVotedCount={votedCount} totalPlayers={players.length} />
    </div>
  );
}
