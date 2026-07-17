import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { generateBuyerResponse } from '@/lib/gemini';
import type { Message, Scenario, BuyerType } from '@/types';

export async function POST(request: Request) {
  const session = await requireAuth();
  const { sessionId, messages } = await request.json();

  if (!sessionId || !messages) {
    return NextResponse.json({ error: 'Missing sessionId or messages' }, { status: 400 });
  }

  const practiceSession = await prisma.session.findUnique({
    where: { id: sessionId },
  });

  if (!practiceSession || practiceSession.userId !== session.userId) {
    return NextResponse.json({ error: 'Session not found' }, { status: 404 });
  }

  try {
    const buyerResponse = await generateBuyerResponse(
      messages as Message[],
      practiceSession.scenario as Scenario,
      practiceSession.buyerType as BuyerType
    );

    await prisma.session.update({
      where: { id: sessionId },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      data: { transcript: messages as any },
    });

    return NextResponse.json({ response: buyerResponse });
  } catch (error) {
    console.error('Gemini error:', error);
    return NextResponse.json({ error: 'Failed to generate response' }, { status: 500 });
  }
}
