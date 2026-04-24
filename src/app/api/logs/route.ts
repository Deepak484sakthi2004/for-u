import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const date = searchParams.get("date");

  const logs = await prisma.log.findMany({
    where: {
      userId: session.user.id,
      ...(date ? { date } : {}),
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(logs);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { date, content, mood } = await req.json();

  if (!date || !content) {
    return NextResponse.json(
      { error: "Date and content are required" },
      { status: 400 }
    );
  }

  const existing = await prisma.log.findFirst({
    where: { userId: session.user.id, date },
  });

  let log;
  if (existing) {
    log = await prisma.log.update({
      where: { id: existing.id },
      data: { content, mood },
    });
  } else {
    log = await prisma.log.create({
      data: {
        userId: session.user.id,
        date,
        content,
        mood,
      },
    });
  }

  return NextResponse.json(log);
}
