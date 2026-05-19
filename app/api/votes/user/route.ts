import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await requireUser();
  const votes = await prisma.vote.findMany({
    where: { userId: user.id },
    orderBy: { updatedAt: "desc" },
    include: { player: true }
  });

  return NextResponse.json({ votes });
}
