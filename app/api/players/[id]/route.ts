import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getPlayersWithMarket } from "@/lib/market";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  const { id } = await params;
  const player = (await getPlayersWithMarket(user?.id)).find((candidate) => candidate.id === id);

  if (!player) {
    return NextResponse.json({ error: "Player not found." }, { status: 404 });
  }

  return NextResponse.json({ player });
}
