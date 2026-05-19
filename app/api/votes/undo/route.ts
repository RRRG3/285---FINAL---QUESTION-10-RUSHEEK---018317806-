import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST() {
  const user = await requireUser();
  const lastVote = await prisma.vote.findFirst({
    where: { userId: user.id },
    orderBy: { updatedAt: "desc" }
  });

  if (!lastVote) {
    return NextResponse.json({ removed: false });
  }

  await prisma.vote.delete({ where: { id: lastVote.id } });
  await prisma.activityLog.create({
    data: {
      userId: user.id,
      playerId: lastVote.playerId,
      action: "UNDO_VOTE",
      metadata: JSON.stringify({ decision: lastVote.decision })
    }
  });

  return NextResponse.json({ removed: true, playerId: lastVote.playerId });
}
