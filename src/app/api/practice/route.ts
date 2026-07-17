import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';

export async function POST(request: Request) {
  const session = await requireAuth();
  const { scenario, buyerType } = await request.json();

  if (!scenario || !buyerType) {
    return NextResponse.json({ error: 'Missing scenario or buyerType' }, { status: 400 });
  }

  const practiceSession = await prisma.session.create({
    data: {
      userId: session.userId,
      scenario,
      buyerType,
      transcript: [],
    },
  });

  return NextResponse.json({ sessionId: practiceSession.id });
}
