import type { Player } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  PlayerRole,
  type MarketAnalytics,
  type PlayerWithMarket,
  type VoteDecision
} from "@/types/auction";

type PlayerFilters = {
  role?: string | null;
  nationality?: string | null;
  priceBand?: string | null;
  risk?: string | null;
  q?: string | null;
  sort?: string | null;
};

function toRole(value?: string | null): PlayerRole | undefined {
  const normalized = value?.toUpperCase().replaceAll("-", "_");
  if (
    normalized === "BATTER" ||
    normalized === "BOWLER" ||
    normalized === "ALL_ROUNDER" ||
    normalized === "WICKETKEEPER"
  ) {
    return normalized;
  }

  return undefined;
}

function bidRate(bidCount: number, passCount: number) {
  const decisiveVotes = bidCount + passCount;
  return decisiveVotes === 0 ? 0 : Math.round((bidCount / decisiveVotes) * 100);
}

function controversyScore(bidPercentage: number, totalVotes: number) {
  if (totalVotes === 0) {
    return 0;
  }

  return Math.round((100 - Math.abs(50 - bidPercentage) * 2) * Math.min(1, totalVotes / 5));
}

function getValueTier(player: Player, bidPercentage: number): PlayerWithMarket["valueTier"] {
  if (player.riskRating >= 78) {
    return "Risky";
  }

  if (player.basePrice <= 80 && bidPercentage >= 65 && player.formRating >= 72) {
    return "Bargain";
  }

  if (player.basePrice >= 220 || bidPercentage >= 82) {
    return "Premium";
  }

  return "Fair Price";
}

function getMatchScore(player: Player, bidPercentage: number) {
  return Math.max(
    0,
    Math.min(100, Math.round(bidPercentage * 0.55 + player.formRating * 0.35 - player.riskRating * 0.18 + 22))
  );
}

function sortPlayers(players: PlayerWithMarket[], sort?: string | null) {
  const sorted = [...players];

  if (sort === "avoided") {
    return sorted.sort((a, b) => b.passPercentage - a.passPercentage || b.totalVotes - a.totalVotes);
  }

  if (sort === "controversial") {
    return sorted.sort((a, b) => b.controversyScore - a.controversyScore || b.totalVotes - a.totalVotes);
  }

  if (sort === "price") {
    return sorted.sort((a, b) => b.basePrice - a.basePrice);
  }

  if (sort === "form") {
    return sorted.sort((a, b) => b.formRating - a.formRating);
  }

  return sorted.sort((a, b) => b.bidPercentage - a.bidPercentage || b.totalVotes - a.totalVotes);
}

export async function getPlayersWithMarket(userId?: string, filters: PlayerFilters = {}) {
  const role = toRole(filters.role);
  const where = {
    ...(role ? { role } : {}),
    ...(filters.nationality && filters.nationality !== "all"
      ? { nationality: filters.nationality }
      : {}),
    ...(filters.q
      ? {
          OR: [
            { name: { contains: filters.q } },
            { scoutingBlurb: { contains: filters.q } },
            { previousTeam: { contains: filters.q } }
          ]
        }
      : {})
  };

  const [players, groupedVotes, userVotes] = await Promise.all([
    prisma.player.findMany({ where, orderBy: { name: "asc" } }),
    prisma.vote.groupBy({
      by: ["playerId", "decision"],
      _count: { _all: true }
    }),
    userId
      ? prisma.vote.findMany({
          where: { userId },
          select: { playerId: true, decision: true, updatedAt: true },
          orderBy: { updatedAt: "desc" }
        })
      : Promise.resolve([])
  ]);

  const counts = new Map<string, Record<VoteDecision, number>>();
  for (const vote of groupedVotes) {
    const existing = counts.get(vote.playerId) ?? { BID: 0, PASS: 0, SKIP: 0 };
    existing[vote.decision as VoteDecision] = vote._count._all;
    counts.set(vote.playerId, existing);
  }

  const userVoteMap = new Map<string, VoteDecision>(
    userVotes.map((vote) => [vote.playerId, vote.decision as VoteDecision])
  );
  const roleRanks = new Map<PlayerRole, number>();
  const rankedBase = players.map((player) => {
    const voteCounts = counts.get(player.id) ?? { BID: 0, PASS: 0, SKIP: 0 };
    const bidPercentage = bidRate(voteCounts.BID, voteCounts.PASS);
    const passPercentage = voteCounts.BID + voteCounts.PASS === 0 ? 0 : 100 - bidPercentage;
    const totalVotes = voteCounts.BID + voteCounts.PASS + voteCounts.SKIP;

    let tags: string[] = [];
    try {
      const parsed = JSON.parse(player.tags);
      if (Array.isArray(parsed)) tags = parsed as string[];
    } catch {
      tags = [];
    }

    return {
      ...player,
      role: player.role as PlayerRole,
      tags,
      bidCount: voteCounts.BID,
      passCount: voteCounts.PASS,
      skipCount: voteCounts.SKIP,
      totalVotes,
      bidPercentage,
      passPercentage,
      controversyScore: controversyScore(bidPercentage, totalVotes),
      crowdRank: 0,
      roleRank: 0,
      userDecision: userVoteMap.get(player.id) ?? null,
      matchScore: getMatchScore(player, bidPercentage),
      valueTier: getValueTier(player, bidPercentage)
    };
  });

  const crowdRanked = [...rankedBase].sort(
    (a, b) => b.bidPercentage - a.bidPercentage || b.totalVotes - a.totalVotes || b.formRating - a.formRating
  );

  crowdRanked.forEach((player, index) => {
    player.crowdRank = index + 1;
    const currentRoleRank = (roleRanks.get(player.role) ?? 0) + 1;
    roleRanks.set(player.role, currentRoleRank);
    player.roleRank = currentRoleRank;
  });

  let result = rankedBase;
  if (filters.priceBand === "budget") {
    result = result.filter((player) => player.basePrice <= 80);
  } else if (filters.priceBand === "mid") {
    result = result.filter((player) => player.basePrice > 80 && player.basePrice <= 180);
  } else if (filters.priceBand === "premium") {
    result = result.filter((player) => player.basePrice > 180);
  }

  if (filters.risk === "low") {
    result = result.filter((player) => player.riskRating <= 42);
  } else if (filters.risk === "medium") {
    result = result.filter((player) => player.riskRating > 42 && player.riskRating <= 70);
  } else if (filters.risk === "high") {
    result = result.filter((player) => player.riskRating > 70);
  }

  return sortPlayers(result, filters.sort);
}

export async function getMarketAnalytics(userId?: string): Promise<MarketAnalytics> {
  const players = await getPlayersWithMarket(userId);
  const bidCount = players.reduce((total, player) => total + player.bidCount, 0);
  const passCount = players.reduce((total, player) => total + player.passCount, 0);
  const skipCount = players.reduce((total, player) => total + player.skipCount, 0);
  const totalVotes = bidCount + passCount + skipCount;
  const bidPercentage = bidRate(bidCount, passCount);
  const roleDistribution = Object.entries(
    players.reduce<Record<string, number>>((acc, player) => {
      acc[player.role] = (acc[player.role] ?? 0) + 1;
      return acc;
    }, {})
  ).map(([role, count]) => ({ role: role as PlayerRole, count }));

  return {
    totalPlayers: players.length,
    totalVotes,
    bidCount,
    passCount,
    skipCount,
    bidPercentage,
    passPercentage: bidCount + passCount === 0 ? 0 : 100 - bidPercentage,
    roleDistribution,
    topCrowdTargets: [...players].sort((a, b) => b.bidPercentage - a.bidPercentage).slice(0, 8),
    controversialPlayers: [...players].sort((a, b) => b.controversyScore - a.controversyScore).slice(0, 8)
  };
}

export async function getNextUnvotedPlayer(userId: string) {
  const voted = await prisma.vote.findMany({
    where: { userId },
    select: { playerId: true }
  });

  const votedIds = voted.map((vote) => vote.playerId);

  return prisma.player.findFirst({
    where: {
      id: { notIn: votedIds }
    },
    orderBy: [{ formRating: "desc" }, { name: "asc" }]
  });
}
