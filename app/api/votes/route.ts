import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { voteSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const user = await requireUser();
  const parsed = voteSchema.safeParse(await request.json());

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid vote payload." }, { status: 400 });
  }

  const player = await prisma.player.findUnique({ where: { id: parsed.data.playerId } });
  if (!player) {
    return NextResponse.json({ error: "Unknown player." }, { status: 404 });
  }

  const vote = await prisma.vote.upsert({
    where: {
      userId_playerId: {
        userId: user.id,
        playerId: parsed.data.playerId
      }
    },
    create: {
      userId: user.id,
      playerId: parsed.data.playerId,
      decision: parsed.data.decision
    },
    update: {
      decision: parsed.data.decision
    }
  });

  await prisma.activityLog.create({
    data: {
      userId: user.id,
      playerId: parsed.data.playerId,
      action: `VOTE_${parsed.data.decision}`,
      metadata: JSON.stringify({ decision: parsed.data.decision })
    }
  });

  return NextResponse.json({ vote });
}
