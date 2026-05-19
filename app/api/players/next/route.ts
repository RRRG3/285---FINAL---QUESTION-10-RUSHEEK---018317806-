import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { getNextUnvotedPlayer } from "@/lib/market";

export async function GET() {
  const user = await requireUser();
  const player = await getNextUnvotedPlayer(user.id);
  return NextResponse.json({ player });
}
