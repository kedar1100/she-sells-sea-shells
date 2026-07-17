import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { scoreConversation } from '@/lib/gemini';
import type { Message, Scenario, BuyerType } from '@/types';

export async function POST(request: Request) {
  const session = await requireAuth();
  const { sessionId } = await request.json();

  if (!sessionId) {
    return NextResponse.json({ error: 'Missing sessionId' }, { status: 400 });
  }

  const practiceSession = await prisma.session.findUnique({
    where: { id: sessionId },
  });

  if (!practiceSession || practiceSession.userId !== session.userId) {
    return NextResponse.json({ error: 'Session not found' }, { status: 404 });
  }

  try {
    const scores = await scoreConversation(
      practiceSession.transcript as unknown as Message[],
      practiceSession.scenario as Scenario,
      practiceSession.buyerType as BuyerType
    );

    await prisma.session.update({
      where: { id: sessionId },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      data: { scores: scores as any, completedAt: new Date() },
    });

    return NextResponse.json({ scores });
  } catch (error) {
    console.error('Scoring error:', error);
    return NextResponse.json({ error: 'Failed to score conversation' }, { status: 500 });
  }
}
