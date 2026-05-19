import { EmptyState } from "@/components/empty-state";
import { LiveRefresher } from "@/components/live-refresher";
import { SquadBalance } from "@/components/squad-balance";
import { TargetCard } from "@/components/target-card";
import { getCurrentUser } from "@/lib/auth";
import { getPlayersWithMarket } from "@/lib/market";

export const dynamic = "force-dynamic";

export default async function TargetsPage() {
  const user = await getCurrentUser();
  const players = await getPlayersWithMarket(user?.id);
  const targets = players
    .filter((player) => player.userDecision === "BID" && player.bidPercentage >= 65)
    .sort((a, b) => b.matchScore - a.matchScore);

  return (
    <div className="grid gap-5">
      <header>
        <div className="flex items-center gap-3">
          <p className="text-xs font-black uppercase tracking-[0.26em] text-auction-gold">
            Your auction room
          </p>
          <LiveRefresher intervalMs={12000} />
        </div>
        <h1 className="mt-2 font-display text-4xl font-black text-white md:text-5xl">Targets</h1>
      </header>

      {targets.length === 0 ? (
        <EmptyState
          title="No targets unlocked yet"
          body="Bid on players in Scout. Players appear here when your Bid aligns with a crowd bid rate above 65%."
        />
      ) : (
        <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
          <div className="grid gap-4 md:grid-cols-2">
            {targets.map((player) => (
              <TargetCard key={player.id} player={player} />
            ))}
          </div>
          <SquadBalance players={targets} />
        </div>
      )}
    </div>
  );
}
