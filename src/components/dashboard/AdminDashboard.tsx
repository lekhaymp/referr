'use client';

import { useState, useEffect } from 'react';
import { useAppStore } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from 'sonner';
import {
  Users, DollarSign, ShoppingCart, Ticket, Wifi, TrendingUp,
  RefreshCw, LogIn, Eye, Star, MessageSquare, ArrowDownLeft, Clock,
  UserCheck, UserX, Activity, BarChart3,
} from 'lucide-react';
import { motion } from 'framer-motion';

function formatPrice(n: number): string {
  if (!n) return '۰';
  return Math.round(n).toLocaleString('fa-IR');
}

function toPersianNum(n: number | string): string {
  return n.toString().replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[parseInt(d)]);
}

function formatDate(d: string): string {
  try { return new Date(d).toLocaleDateString('fa-IR'); } catch { return d; }
}

function formatTime(d: string): string {
  try { return new Date(d).toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }); } catch { return d; }
}

function formatDateTime(d: string): string {
  return formatDate(d) + ' - ' + formatTime(d);
}

function FadeIn({ children }: { children: React.ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
      {children}
    </motion.div>
  );
}

export function AdminDashboardView() {
  const [stats, setStats] = useState<any>(null);
  const [loginLogs, setLoginLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [logLoading, setLogLoading] = useState(true);

  useEffect(() => { loadStats(); loadLoginLogs(); }, []);

  const loadStats = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/stats');
      if (res.ok) {
        setStats(await res.json());
      } else {
        const d = await res.json().catch(() => ({}));
        console.error('Stats API error:', res.status, d);
        toast.error(d.error || 'خطا در دریافت آمار');
      }
    } catch (e) {
      console.error('Stats fetch error:', e);
      toast.error('خطا در اتصال به سرور');
    } finally { setLoading(false); }
  };

  const loadLoginLogs = async () => {
    setLogLoading(true);
    try {
      const res = await fetch('/api/admin/login-logs?limit=8');
      if (res.ok) {
        const data = await res.json();
        setLoginLogs(data.logs || data || []);
      }
    } catch {} finally { setLogLoading(false); }
  };

  if (loading) return <div className="flex items-center justify-center h-96"><div className="animate-spin w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full" /></div>;
  if (!stats) return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-4">
        <Activity className="w-8 h-8 text-red-400" />
      </div>
      <p className="text-gray-600 mb-4">خطا در بارگذاری اطلاعات</p>
      <Button variant="outline" onClick={loadStats} className="gap-2">
        <RefreshCw className="w-4 h-4" />
        تلاش مجدد
      </Button>
    </div>
  );

  const statCards = [
    { title: 'کل کاربران', value: toPersianNum(stats.totalUsers || 0), icon: Users, color: 'from-emerald-500 to-teal-600', sub: 'ثبت‌نام شده' },
    { title: 'کاربران آنلاین', value: toPersianNum(stats.onlineUsers || 0), icon: Wifi, color: 'from-sky-500 to-blue-600', sub: 'فعال الان' },
    { title: 'درآمد کل فروش', value: formatPrice(stats.totalRevenue) + ' تومان', icon: DollarSign, color: 'from-amber-500 to-orange-600', sub: toPersianNum(stats.totalPurchases || 0) + ' خرید' },
    { title: 'کمیسیون پرداخت شده', value: formatPrice(stats.totalCommissions) + ' تومان', icon: TrendingUp, color: 'from-violet-500 to-purple-600', sub: 'مجموع' },
    { title: 'خریدهای موفق', value: toPersianNum(stats.totalPurchases || 0), icon: ShoppingCart, color: 'from-rose-500 to-red-600', sub: 'تکمیل شده' },
    { title: 'تیکت‌های باز', value: toPersianNum(stats.openTickets || 0), icon: Ticket, color: 'from-indigo-500 to-blue-600', sub: 'نیاز به پاسخ' },
    { title: 'نظرات در انتظار', value: toPersianNum(stats.pendingReviews || 0), icon: Star, color: 'from-pink-500 to-rose-600', sub: 'بررسی نشده' },
    { title: 'درخواست برداشت', value: formatPrice(stats.totalWithdrawals) + ' تومان', icon: ArrowDownLeft, color: 'from-orange-500 to-amber-600', sub: 'مجموع' },
  ];

  const statusBadge = (status: string) => {
    const map: Record<string, { label: string; cls: string }> = {
      COMPLETED: { label: 'تکمیل', cls: 'bg-emerald-100 text-emerald-700 border-0' },
      PENDING: { label: 'در انتظار', cls: 'bg-amber-100 text-amber-700 border-0' },
      FAILED: { label: 'ناموفق', cls: 'bg-red-100 text-red-700 border-0' },
      CANCELLED: { label: 'لغو', cls: 'bg-gray-200 text-gray-600 border-0' },
    };
    const c = map[status] || { label: status, cls: 'bg-gray-200 text-gray-600 border-0' };
    return <Badge className={c.cls}>{c.label}</Badge>;
  };

  const typeLabel = (type: string) => {
    const map: Record<string, { label: string; cls: string }> = {
      PURCHASE: { label: 'خرید', cls: 'bg-blue-100 text-blue-700 border-blue-200' },
      COMMISSION: { label: 'کمیسیون', cls: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
      WITHDRAWAL: { label: 'برداشت', cls: 'bg-orange-100 text-orange-700 border-orange-200' },
      DEPOSIT: { label: 'واریز', cls: 'bg-purple-100 text-purple-700 border-purple-200' },
    };
    const c = map[type] || { label: type, cls: 'bg-gray-100 text-gray-500' };
    return <Badge variant="outline" className={c.cls}>{c.label}</Badge>;
  };

  return (
    <FadeIn>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-black text-gray-900">داشبورد مدیریت</h2>
            <p className="text-gray-500 text-sm mt-1">خلاصه وضعیت سیستم</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => { loadStats(); loadLoginLogs(); }}>
            <RefreshCw className="w-4 h-4 ml-1" />بروزرسانی
          </Button>
        </div>

        {/* Stat Cards - 2 rows of 4 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((card) => (
            <Card key={card.title} className="border-0 shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
              <CardContent className="p-0">
                <div className={`h-1.5 bg-gradient-to-l ${card.color}`} />
                <div className="p-5 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-500 mb-1">{card.title}</p>
                    <p className="text-lg font-black text-gray-900">{card.value}</p>
                    <p className="text-[11px] text-gray-400 mt-1">{card.sub}</p>
                  </div>
                  <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${card.color} flex items-center justify-center`}>
                    <card.icon className="w-5 h-5 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Middle Row: Recent Users + Top Referrers + Online Users */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Recent Users */}
          <Card className="border-0 shadow-lg">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <Users className="w-4 h-4 text-emerald-600" />
                آخرین کاربران
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2.5">
                {stats.recentUsers?.map((u: any) => (
                  <div key={u.id} className="flex items-center justify-between p-2.5 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center text-xs font-bold text-emerald-700">
                        {u.name?.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-medium leading-tight">{u.name}</p>
                        <p className="text-[11px] text-gray-400" dir="ltr">{u.phone}</p>
                      </div>
                    </div>
                    <div className="text-left">
                      {u.isOnline
                        ? <Badge className="bg-emerald-100 text-emerald-700 border-0 text-[10px]">آنلاین</Badge>
                        : <Badge variant="secondary" className="text-[10px]">آفلاین</Badge>
                      }
                    </div>
                  </div>
                ))}
                {(!stats.recentUsers || stats.recentUsers.length === 0) && (
                  <p className="text-center text-gray-400 text-sm py-6">هنوز کاربری ثبت‌نام نکرده</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Top Referrers */}
          <Card className="border-0 shadow-lg">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-amber-600" />
                برترین معرف‌ها
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2.5">
                {stats.topReferrers?.map((r: any, i: number) => (
                  <div key={r.id} className="flex items-center justify-between p-2.5 bg-gray-50 rounded-xl">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                        i === 0 ? 'bg-amber-100 text-amber-700' : i === 1 ? 'bg-gray-200 text-gray-600' : i === 2 ? 'bg-orange-100 text-orange-600' : 'bg-gray-100 text-gray-500'
                      }`}>
                        {toPersianNum(i + 1)}
                      </div>
                      <div>
                        <p className="text-sm font-medium leading-tight">{r.name}</p>
                        <p className="text-[11px] text-gray-400">{toPersianNum(r.referralCount || 0)} معرفی</p>
                      </div>
                    </div>
                    <p className="text-xs font-bold text-emerald-600">{formatPrice(r.totalEarnings || 0)} ت</p>
                  </div>
                ))}
                {(!stats.topReferrers || stats.topReferrers.length === 0) && (
                  <p className="text-center text-gray-400 text-sm py-6">داده‌ای موجود نیست</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Recent Login Logs */}
          <Card className="border-0 shadow-lg">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <LogIn className="w-4 h-4 text-blue-600" />
                آخرین ورودها
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2.5">
                {logLoading ? (
                  <div className="space-y-2">
                    {[1,2,3,4].map(i => <div key={i} className="h-10 bg-gray-100 rounded-xl animate-pulse" />)}
                  </div>
                ) : loginLogs.length > 0 ? (
                  loginLogs.map((log: any) => (
                    <div key={log.id} className="flex items-center justify-between p-2.5 bg-gray-50 rounded-xl">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                          <LogIn className="w-3.5 h-3.5 text-blue-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium leading-tight">{log.user?.name || 'نامشخص'}</p>
                          <p className="text-[11px] text-gray-400" dir="ltr">{log.ip || '-'}</p>
                        </div>
                      </div>
                      <p className="text-[10px] text-gray-400">{formatDateTime(log.createdAt)}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-gray-400 text-sm py-6">هنوز ورودی ثبت نشده</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Transactions Table */}
        <Card className="border-0 shadow-lg">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <Activity className="w-4 h-4 text-violet-600" />
              آخرین تراکنش‌ها
            </CardTitle>
          </CardHeader>
          <CardContent>
            {stats.recentTransactions?.length > 0 ? (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-right">کاربر</TableHead>
                      <TableHead className="text-right">نوع</TableHead>
                      <TableHead className="text-right">مبلغ</TableHead>
                      <TableHead className="text-right">وضعیت</TableHead>
                      <TableHead className="text-right">تاریخ</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {stats.recentTransactions.map((t: any) => (
                      <TableRow key={t.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium text-sm">{t.user?.name || '-'}</p>
                            <p className="text-[11px] text-gray-400" dir="ltr">{t.user?.phone || ''}</p>
                          </div>
                        </TableCell>
                        <TableCell>{typeLabel(t.type)}</TableCell>
                        <TableCell className="font-bold text-sm">{formatPrice(t.amount)} تومان</TableCell>
                        <TableCell>{statusBadge(t.status)}</TableCell>
                        <TableCell className="text-xs text-gray-500">{formatDateTime(t.createdAt)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <p className="text-center text-gray-400 text-sm py-6">تراکنشی ثبت نشده</p>
            )}
          </CardContent>
        </Card>
      </div>
    </FadeIn>
  );
}
