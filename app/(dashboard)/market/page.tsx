import { FilterBar } from "@/components/filter-bar";
import { LiveRefresher } from "@/components/live-refresher";
import { MarketCharts } from "@/components/market-charts";
import { MarketLeaderboard } from "@/components/market-leaderboard";
import { StatPill } from "@/components/stat-pill";
import { getCurrentUser } from "@/lib/auth";
import { getMarketAnalytics, getPlayersWithMarket } from "@/lib/market";

// Force every request to recompute aggregates so polling sees fresh counts.
export const dynamic = "force-dynamic";

export default async function MarketPage({
  searchParams
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const user = await getCurrentUser();
  const filters = Object.fromEntries(
    Object.entries(params).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
  );
  const [players, analytics] = await Promise.all([
    getPlayersWithMarket(user?.id, filters),
    getMarketAnalytics(user?.id)
  ]);

  return (
    <div className="grid gap-5">
      <header className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <div className="flex items-center gap-3">
            <p className="text-xs font-black uppercase tracking-[0.26em] text-auction-gold">
              Market board
            </p>
            <LiveRefresher />
          </div>
          <h1 className="mt-2 font-display text-4xl font-black text-white md:text-5xl">
            Crowd sentiment
          </h1>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <StatPill label="Bids" value={analytics.bidCount} />
          <StatPill label="Passes" value={analytics.passCount} />
          <StatPill label="Bid rate" value={`${analytics.bidPercentage}%`} />
        </div>
      </header>

      <FilterBar />
      <MarketCharts analytics={analytics} />

      <section className="grid gap-4 xl:grid-cols-[1fr_360px]">
        <MarketLeaderboard players={players} />
        <div className="grid content-start gap-4">
          <MiniBoard title="Most wanted" players={analytics.topCrowdTargets} />
          <MiniBoard title="Most debated" players={analytics.controversialPlayers} />
        </div>
      </section>
    </div>
  );
}

function MiniBoard({ title, players }: { title: string; players: Awaited<ReturnType<typeof getPlayersWithMarket>> }) {
  return (
    <div className="glass-panel rounded-lg p-5">
      <h2 className="text-lg font-black text-white">{title}</h2>
      <div className="mt-4 grid gap-3">
        {players.slice(0, 5).map((player) => (
          <div key={player.id} className="flex items-center gap-3">
            <img src={player.imageSvgPath} alt="" className="h-11 w-11 rounded-md object-cover" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-black text-white">{player.name}</p>
              <p className="text-xs text-white/48">{player.bidPercentage}% bid / {player.controversyScore} debate</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
