import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getPlayersWithMarket } from "@/lib/market";
import { playerFilterSchema } from "@/lib/validation";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const filters = playerFilterSchema.parse(Object.fromEntries(url.searchParams.entries()));
  const user = await getCurrentUser();
  const players = await getPlayersWithMarket(user?.id, filters);
  return NextResponse.json({ players });
}
