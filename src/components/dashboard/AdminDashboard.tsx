'use client';

import { useState, useEffect } from 'react';
import { useAppStore } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from 'sonner';
import { Users, DollarSign, ShoppingCart, Ticket, Wifi, TrendingUp, ArrowUpLeft, RefreshCw } from 'lucide-react';

function formatPrice(n: number): string {
  if (!n) return '۰';
  return Math.round(n).toLocaleString('fa-IR');
}

export function AdminDashboardView() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadStats(); }, []);

  const loadStats = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/stats');
      if (res.ok) setStats(await res.json());
    } catch {} finally { setLoading(false); }
  };

  if (loading) return <div className="flex items-center justify-center h-96"><div className="animate-spin w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full" /></div>;
  if (!stats) return <div className="text-center py-20 text-gray-500">خطا در بارگذاری</div>;

  const statCards = [
    { title: 'کل کاربران', value: stats.totalUsers, icon: Users, color: 'from-emerald-500 to-teal-600' },
    { title: 'کاربران آنلاین', value: stats.onlineUsers, icon: Wifi, color: 'from-sky-500 to-blue-600' },
    { title: 'درآمد کل فروش', value: formatPrice(stats.totalRevenue) + ' تومان', icon: DollarSign, color: 'from-amber-500 to-orange-600' },
    { title: 'کمیسیون پرداخت شده', value: formatPrice(stats.totalCommissions) + ' تومان', icon: TrendingUp, color: 'from-violet-500 to-purple-600' },
    { title: 'خریدهای موفق', value: stats.totalPurchases, icon: ShoppingCart, color: 'from-rose-500 to-red-600' },
    { title: 'تیکت‌های باز', value: stats.openTickets, icon: Ticket, color: 'from-indigo-500 to-blue-600' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-gray-900">داشبورد مدیریت</h2>
          <p className="text-gray-500 text-sm mt-1">خلاصه وضعیت سیستم</p>
        </div>
        <Button variant="outline" size="sm" onClick={loadStats}><RefreshCw className="w-4 h-4 ml-1" />بروزرسانی</Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map((card, i) => (
          <Card key={card.title} className="border-0 shadow-lg overflow-hidden">
            <CardContent className="p-0">
              <div className={`h-1.5 bg-gradient-to-l ${card.color}`} />
              <div className="p-5 flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 mb-1">{card.title}</p>
                  <p className="text-xl font-black text-gray-900">{card.value}</p>
                </div>
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${card.color} flex items-center justify-center`}>
                  <card.icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="border-0 shadow-lg">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-bold">آخرین کاربران</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats.recentUsers?.map((u: any) => (
                <div key={u.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-emerald-100 rounded-full flex items-center justify-center text-sm font-bold text-emerald-700">{u.name?.charAt(0)}</div>
                    <div>
                      <p className="text-sm font-medium">{u.name}</p>
                      <p className="text-xs text-gray-500" dir="ltr">{u.phone}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {u.isOnline ? <Badge className="bg-emerald-100 text-emerald-700 border-0">آنلاین</Badge> : <Badge variant="secondary">آفلاین</Badge>}
                  </div>
                </div>
              ))}
              {(!stats.recentUsers || stats.recentUsers.length === 0) && <p className="text-center text-gray-500 text-sm py-4">هنوز کاربری ثبت‌نام نکرده</p>}
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-bold">برترین معرف‌ها</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats.topReferrers?.map((r: any, i: number) => (
                <div key={r.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold ${i === 0 ? 'bg-amber-100 text-amber-700' : i === 1 ? 'bg-gray-200 text-gray-600' : 'bg-orange-100 text-orange-600'}`}>
                      {i + 1}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{r.name}</p>
                      <p className="text-xs text-gray-500">{r.referralCount} معرفی</p>
                    </div>
                  </div>
                  <p className="text-sm font-bold text-emerald-600">{formatPrice(r.totalEarnings)} تومان</p>
                </div>
              ))}
              {(!stats.topReferrers || stats.topReferrers.length === 0) && <p className="text-center text-gray-500 text-sm py-4">داده‌ای موجود نیست</p>}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Transactions */}
      <Card className="border-0 shadow-lg">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-bold">آخرین تراکنش‌ها</CardTitle>
        </CardHeader>
        <CardContent>
          {stats.recentTransactions?.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-right">کاربر</TableHead>
                  <TableHead className="text-right">نوع</TableHead>
                  <TableHead className="text-right">مبلغ</TableHead>
                  <TableHead className="text-right">وضعیت</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stats.recentTransactions.map((t: any) => (
                  <TableRow key={t.id}>
                    <TableCell className="font-medium text-sm">{t.user?.name || '-'}</TableCell>
                    <TableCell><Badge variant="outline">{t.type === 'PURCHASE' ? 'خرید' : t.type === 'COMMISSION' ? 'کمیسیون' : 'برداشت'}</Badge></TableCell>
                    <TableCell className="font-bold">{formatPrice(t.amount)} تومان</TableCell>
                    <TableCell>
                      <Badge className={t.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-700 border-0' : t.status === 'PENDING' ? 'bg-amber-100 text-amber-700 border-0' : 'bg-red-100 text-red-700 border-0'}>
                        {t.status === 'COMPLETED' ? 'تکمیل' : t.status === 'PENDING' ? 'در انتظار' : 'لغو'}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : <p className="text-center text-gray-500 text-sm py-4">تراکنشی ثبت نشده</p>}
        </CardContent>
      </Card>
    </div>
  );
}
