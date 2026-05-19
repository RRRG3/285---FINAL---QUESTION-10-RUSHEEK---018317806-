// PlayerRole and VoteDecision are stored as TEXT in SQLite (no native enums).
// These const objects let the rest of the code keep using `PlayerRole.BATTER`
// style references while staying type-safe.

export const PlayerRole = {
  BATTER: "BATTER",
  BOWLER: "BOWLER",
  ALL_ROUNDER: "ALL_ROUNDER",
  WICKETKEEPER: "WICKETKEEPER"
} as const;
export type PlayerRole = (typeof PlayerRole)[keyof typeof PlayerRole];

export const VoteDecision = {
  BID: "BID",
  PASS: "PASS",
  SKIP: "SKIP"
} as const;
export type VoteDecision = (typeof VoteDecision)[keyof typeof VoteDecision];

export type PlayerWithMarket = {
  id: string;
  name: string;
  role: PlayerRole;
  nationality: string;
  age: number;
  battingStyle: string;
  bowlingStyle: string;
  basePrice: number;
  previousTeam: string;
  formRating: number;
  riskRating: number;
  strikeRate: number;
  economy: number;
  wickets: number;
  runs: number;
  tags: string[];
  scoutingBlurb: string;
  imageSvgPath: string;
  bidCount: number;
  passCount: number;
  skipCount: number;
  totalVotes: number;
  bidPercentage: number;
  passPercentage: number;
  controversyScore: number;
  crowdRank: number;
  roleRank: number;
  userDecision: VoteDecision | null;
  matchScore: number;
  valueTier: "Bargain" | "Fair Price" | "Premium" | "Risky";
};

export type MarketAnalytics = {
  totalPlayers: number;
  totalVotes: number;
  bidCount: number;
  passCount: number;
  skipCount: number;
  bidPercentage: number;
  passPercentage: number;
  roleDistribution: Array<{ role: PlayerRole; count: number }>;
  topCrowdTargets: PlayerWithMarket[];
  controversialPlayers: PlayerWithMarket[];
};
