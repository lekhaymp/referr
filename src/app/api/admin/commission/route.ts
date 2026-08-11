import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    const setting = await db.siteSetting.findUnique({ where: { key: 'globalCommissionRate' } });
    return NextResponse.json({ rate: setting ? parseFloat(setting.value) : 5 });
  } catch (error) {
    return NextResponse.json({ error: 'خطا' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    const { userId, rate, isGlobal } = await req.json();
    if (isGlobal) {
      await db.siteSetting.upsert({
        where: { key: 'globalCommissionRate' },
        update: { value: rate.toString() },
        create: { key: 'globalCommissionRate', value: rate.toString() },
      });
      // Also reset all users without custom rates
      const usersWithoutCustom = await db.user.findMany({ where: { role: 'USER', commissionRate: null } });
      // Global rate is used as default for users without custom rate
      return NextResponse.json({ success: true, message: 'درصد عمومی بروزرسانی شد' });
    } else {
      await db.user.update({ where: { id: userId }, data: { commissionRate: rate } });
      return NextResponse.json({ success: true, message: 'درصد اختصاصی بروزرسانی شد' });
    }
  } catch (error) {
    console.error('Commission error:', error);
    return NextResponse.json({ error: 'خطا در تنظیم درصد' }, { status: 500 });
  }
}
