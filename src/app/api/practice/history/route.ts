import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';

export async function GET() {
  const session = await requireAuth();

  const sessions = await prisma.session.findMany({
    where: { userId: session.userId },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      scenario: true,
      buyerType: true,
      createdAt: true,
      scores: true,
    },
  });

  return NextResponse.json({ sessions });
}
