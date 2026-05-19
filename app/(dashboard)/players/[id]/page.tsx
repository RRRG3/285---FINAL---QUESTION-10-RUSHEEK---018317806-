import { notFound } from "next/navigation";
import { PlayerCard } from "@/components/player-card";
import { SentimentBar } from "@/components/sentiment-bar";
import { StatPill } from "@/components/stat-pill";
import { getCurrentUser } from "@/lib/auth";
import { getPlayersWithMarket } from "@/lib/market";

export default async function PlayerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  const { id } = await params;
  const player = (await getPlayersWithMarket(user?.id)).find((candidate) => candidate.id === id);

  if (!player) {
    notFound();
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
      <PlayerCard player={player} />
      <aside className="grid content-start gap-4">
        <div className="glass-panel rounded-lg p-5">
          <h1 className="font-display text-4xl font-black text-white">{player.name}</h1>
          <p className="mt-2 text-sm leading-6 text-white/58">{player.scoutingBlurb}</p>
          <SentimentBar bidPercentage={player.bidPercentage} className="mt-5" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <StatPill label="Bid count" value={player.bidCount} />
          <StatPill label="Pass count" value={player.passCount} />
          <StatPill label="Crowd rank" value={`#${player.crowdRank}`} />
          <StatPill label="Role rank" value={`#${player.roleRank}`} />
          <StatPill label="Match score" value={player.matchScore} />
          <StatPill label="Value tier" value={player.valueTier} />
        </div>
        <div className="glass-panel rounded-lg p-5">
          <h2 className="text-lg font-black text-white">Similar profile</h2>
          <p className="mt-2 text-sm leading-6 text-white/58">
            Look for players with matching role rank, price band, and risk score in Market filters.
          </p>
        </div>
      </aside>
    </div>
  );
}
