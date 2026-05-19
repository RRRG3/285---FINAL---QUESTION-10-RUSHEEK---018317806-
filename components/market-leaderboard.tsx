import Link from "next/link";
import { PriceBadge } from "@/components/price-badge";
import { RoleBadge } from "@/components/role-badge";
import { SentimentBar } from "@/components/sentiment-bar";
import type { PlayerWithMarket } from "@/types/auction";

export function MarketLeaderboard({ players }: { players: PlayerWithMarket[] }) {
  return (
    <div className="glass-panel overflow-hidden rounded-lg">
      <div className="grid grid-cols-[56px_1fr_auto] gap-3 border-b border-white/10 px-4 py-3 text-xs font-black uppercase tracking-wide text-white/42 md:grid-cols-[72px_1fr_120px_120px_120px]">
        <span>Rank</span>
        <span>Player</span>
        <span className="hidden md:block">Bid</span>
        <span className="hidden md:block">Votes</span>
        <span>Value</span>
      </div>
      {players.map((player) => (
        <Link
          key={player.id}
          href={`/players/${player.id}`}
          className="grid grid-cols-[56px_1fr_auto] items-center gap-3 border-b border-white/8 px-4 py-3 last:border-b-0 md:grid-cols-[72px_1fr_120px_120px_120px]"
        >
          <p className="text-2xl font-black text-white/80">#{player.crowdRank || "-"}</p>
          <div className="flex min-w-0 items-center gap-3">
            <img src={player.imageSvgPath} alt="" className="h-12 w-12 rounded-md object-cover" />
            <div className="min-w-0">
              <p className="truncate font-black text-white">{player.name}</p>
              <div className="mt-1 flex flex-wrap gap-1">
                <RoleBadge role={player.role} />
              </div>
            </div>
          </div>
          <div className="hidden md:block">
            <p className="font-black text-auction-mint">{player.bidPercentage}%</p>
            <SentimentBar bidPercentage={player.bidPercentage} className="mt-1" />
          </div>
          <p className="hidden text-sm font-bold text-white/58 md:block">
            {player.bidCount} bid / {player.passCount} pass
          </p>
          <div className="text-right md:text-left">
            <PriceBadge value={player.basePrice} />
          </div>
        </Link>
      ))}
    </div>
  );
}
