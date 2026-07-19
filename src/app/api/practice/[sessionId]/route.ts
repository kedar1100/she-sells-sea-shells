import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  const session = await requireAuth();
  const { sessionId } = await params;

  const practiceSession = await prisma.session.findUnique({
    where: { id: sessionId },
    select: {
      id: true,
      scenario: true,
      buyerType: true,
      userId: true,
    },
  });

  if (!practiceSession || practiceSession.userId !== session.userId) {
    return NextResponse.json({ error: 'Session not found' }, { status: 404 });
  }

  return NextResponse.json(practiceSession);
}
