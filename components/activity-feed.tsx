import type { ActivityLog, Player } from "@prisma/client";

export function ActivityFeed({
  activity
}: {
  activity: Array<ActivityLog & { player: Player | null }>;
}) {
  return (
    <div className="glass-panel rounded-lg p-5">
      <h2 className="text-lg font-black text-white">Recent activity</h2>
      <div className="mt-4 grid gap-3">
        {activity.length === 0 ? (
          <p className="text-sm text-white/50">No room activity yet.</p>
        ) : (
          activity.map((item) => (
            <div key={item.id} className="rounded-md border border-white/10 bg-white/5 p-3">
              <p className="text-sm font-black text-white">{item.action.replaceAll("_", " ")}</p>
              <p className="mt-1 text-xs text-white/48">{item.player?.name ?? "Auction room"} / {new Date(item.createdAt).toLocaleString()}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
