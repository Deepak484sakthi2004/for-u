import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { habitId, date } = await req.json();

  if (!habitId || !date) {
    return NextResponse.json(
      { error: "habitId and date are required" },
      { status: 400 }
    );
  }

  const existing = await prisma.habitCheck.findUnique({
    where: {
      habitId_date: { habitId, date },
    },
  });

  if (existing) {
    await prisma.habitCheck.delete({
      where: { id: existing.id },
    });
    return NextResponse.json({ checked: false });
  }

  await prisma.habitCheck.create({
    data: {
      habitId,
      userId: session.user.id,
      date,
    },
  });

  return NextResponse.json({ checked: true });
}
