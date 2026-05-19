import { redirect } from "next/navigation";
import { ActivityFeed } from "@/components/activity-feed";
import { MarketCharts } from "@/components/market-charts";
import { StatPill } from "@/components/stat-pill";
import { getCurrentUser } from "@/lib/auth";
import { getMarketAnalytics } from "@/lib/market";
import { prisma } from "@/lib/prisma";

export default async function AnalyticsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [marketAnalytics, votes, activity] = await Promise.all([
    getMarketAnalytics(user.id),
    prisma.vote.findMany({ where: { userId: user.id }, include: { player: true } }),
    prisma.activityLog.findMany({
      where: { userId: user.id },
      include: { player: true },
      orderBy: { createdAt: "desc" },
      take: 12
    })
  ]);

  const bidCount = votes.filter((vote) => vote.decision === "BID").length;
  const passCount = votes.filter((vote) => vote.decision === "PASS").length;
  const skipCount = votes.filter((vote) => vote.decision === "SKIP").length;
  const averageRisk =
    bidCount === 0
      ? 0
      : Math.round(
          votes
            .filter((vote) => vote.decision === "BID")
            .reduce((total, vote) => total + vote.player.riskRating, 0) / bidCount
        );

  return (
    <div className="grid gap-5">
      <header>
        <p className="text-xs font-black uppercase tracking-[0.26em] text-auction-gold">Scouting analytics</p>
        <h1 className="mt-2 font-display text-4xl font-black text-white md:text-5xl">Your style</h1>
      </header>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatPill label="Scouted" value={votes.length} />
        <StatPill label="Bid" value={bidCount} />
        <StatPill label="Pass" value={passCount} />
        <StatPill label="Risk appetite" value={averageRisk} />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
        <MarketCharts
          analytics={{
            ...marketAnalytics,
            bidCount,
            passCount,
            skipCount,
            totalVotes: votes.length,
            bidPercentage: bidCount + passCount === 0 ? 0 : Math.round((bidCount / (bidCount + passCount)) * 100),
            passPercentage: bidCount + passCount === 0 ? 0 : Math.round((passCount / (bidCount + passCount)) * 100)
          }}
        />
        <ActivityFeed activity={activity} />
      </div>
    </div>
  );
}
