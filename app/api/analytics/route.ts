import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { getPlayersWithMarket } from "@/lib/market";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await requireUser();
  const [players, votes, activity] = await Promise.all([
    getPlayersWithMarket(user.id),
    prisma.vote.findMany({ where: { userId: user.id }, include: { player: true } }),
    prisma.activityLog.findMany({
      where: { userId: user.id },
      include: { player: true },
      orderBy: { createdAt: "desc" },
      take: 12
    })
  ]);
  const bidVotes = votes.filter((vote) => vote.decision === "BID");
  const passVotes = votes.filter((vote) => vote.decision === "PASS");
  const targets = players.filter((player) => player.userDecision === "BID" && player.bidPercentage >= 65);
  const crowdAlignment =
    votes.length === 0
      ? 0
      : Math.round(
          (votes.filter((vote) => {
            const player = players.find((candidate) => candidate.id === vote.playerId);
            return vote.decision === "BID" ? (player?.bidPercentage ?? 0) >= 50 : (player?.bidPercentage ?? 100) < 50;
          }).length /
            votes.length) *
            100
        );

  return NextResponse.json({
    analytics: {
      playersScouted: votes.length,
      bidCount: bidVotes.length,
      passCount: passVotes.length,
      targetCount: targets.length,
      crowdAlignment,
      averageRisk:
        bidVotes.length === 0
          ? 0
          : Math.round(bidVotes.reduce((total, vote) => total + vote.player.riskRating, 0) / bidVotes.length),
      favoriteRoles: Object.entries(
        bidVotes.reduce<Record<string, number>>((acc, vote) => {
          acc[vote.player.role] = (acc[vote.player.role] ?? 0) + 1;
          return acc;
        }, {})
      ).map(([role, count]) => ({ role, count })),
      activity
    }
  });
}
