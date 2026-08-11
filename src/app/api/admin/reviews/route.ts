import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status') || '';
    const where: any = {};
    if (status) where.status = status;
    const reviews = await db.review.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { name: true, phone: true } } },
      take: 50,
    });
    return NextResponse.json(reviews);
  } catch (error) {
    return NextResponse.json({ error: 'خطا' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    const { reviewId, status } = await req.json();
    const review = await db.review.update({ where: { id: reviewId }, data: { status } });
    return NextResponse.json(review);
  } catch (error) {
    return NextResponse.json({ error: 'خطا' }, { status: 500 });
  }
}