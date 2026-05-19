import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getMarketAnalytics, getPlayersWithMarket } from "@/lib/market";
import { playerFilterSchema } from "@/lib/validation";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const filters = playerFilterSchema.parse(Object.fromEntries(url.searchParams.entries()));
  const user = await getCurrentUser();
  const [players, analytics] = await Promise.all([
    getPlayersWithMarket(user?.id, filters),
    getMarketAnalytics(user?.id)
  ]);

  return NextResponse.json({ players, analytics });
}
