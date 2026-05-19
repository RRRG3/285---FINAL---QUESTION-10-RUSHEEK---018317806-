import { Brain, TrendingUp } from "lucide-react";
import { PlayerCard } from "@/components/player-card";
import type { PlayerWithMarket } from "@/types/auction";

export function TargetCard({ player }: { player: PlayerWithMarket }) {
  return (
    <div className="grid gap-3">
      <PlayerCard player={player} compact />
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-lg border border-white/10 bg-white/6 p-4">
          <TrendingUp className="h-5 w-5 text-auction-mint" />
          <p className="mt-2 text-xs uppercase tracking-wide text-white/42">Match score</p>
          <p className="text-2xl font-black text-white">{player.matchScore}</p>
        </div>
        <div className="rounded-lg border border-white/10 bg-white/6 p-4">
          <Brain className="h-5 w-5 text-auction-gold" />
          <p className="mt-2 text-xs uppercase tracking-wide text-white/42">Strategy</p>
          <p className="text-sm font-black text-white">{player.valueTier}</p>
        </div>
      </div>
    </div>
  );
}
