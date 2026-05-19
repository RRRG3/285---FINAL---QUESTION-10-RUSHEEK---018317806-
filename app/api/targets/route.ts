import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { getPlayersWithMarket } from "@/lib/market";

export async function GET() {
  const user = await requireUser();
  const players = await getPlayersWithMarket(user.id);
  const targets = players
    .filter((player) => player.userDecision === "BID" && player.bidPercentage >= 65)
    .sort((a, b) => b.matchScore - a.matchScore);

  return NextResponse.json({ targets });
}
