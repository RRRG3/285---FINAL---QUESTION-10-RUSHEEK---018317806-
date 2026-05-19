import { roleLabel } from "@/components/role-badge";
import type { PlayerRole, PlayerWithMarket } from "@/types/auction";

export function SquadBalance({ players }: { players: PlayerWithMarket[] }) {
  const counts = players.reduce<Record<string, number>>((acc, player) => {
    acc[player.role] = (acc[player.role] ?? 0) + 1;
    return acc;
  }, {});
  const averagePrice =
    players.length === 0
      ? 0
      : Math.round(players.reduce((total, player) => total + player.basePrice, 0) / players.length);

  return (
    <div className="glass-panel rounded-lg p-5">
      <h2 className="text-lg font-black text-white">Squad balance</h2>
      <div className="mt-4 grid gap-3">
        {(Object.keys(counts) as PlayerRole[]).map((role) => (
          <div key={role}>
            <div className="mb-1 flex justify-between text-sm">
              <span className="font-bold text-white">{roleLabel(role)}</span>
              <span className="text-white/54">{counts[role]}</span>
            </div>
            <div className="h-2 rounded-full bg-white/10">
              <div className="h-full rounded-full bg-auction-gold" style={{ width: `${Math.min(100, counts[role] * 18)}%` }} />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-5 rounded-md border border-white/10 bg-white/5 p-4">
        <p className="text-xs uppercase tracking-wide text-white/42">Average base price</p>
        <p className="mt-1 text-2xl font-black text-white">₹{averagePrice}L</p>
      </div>
    </div>
  );
}
