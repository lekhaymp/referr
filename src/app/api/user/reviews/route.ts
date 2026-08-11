import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { db } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const { title, content, rating } = await req.json();
    if (!title || !content) return NextResponse.json({ error: 'عنوان و محتوا الزامی است' }, { status: 400 });
    const review = await db.review.create({
      data: { userId: session.id, title, content, rating: rating || 5 },
    });
    return NextResponse.json(review);
  } catch (error) {
    return NextResponse.json({ error: 'خطا در ثبت نظر' }, { status: 500 });
  }
}

export async function GET() {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const reviews = await db.review.findMany({
      where: { status: 'APPROVED' },
      orderBy: { createdAt: 'desc' },
      take: 20,
      include: { user: { select: { name: true } } },
    });
    return NextResponse.json(reviews);
  } catch (error) {
    return NextResponse.json({ error: 'خطا' }, { status: 500 });
  }
}