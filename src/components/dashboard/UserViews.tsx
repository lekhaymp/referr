'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { useAppStore } from '@/lib/store';
import type { View } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Wallet,
  TrendingUp,
  Users,
  Percent,
  Copy,
  Check,
  ArrowLeft,
  Star,
  Send,
  Plus,
  MessageSquare,
  Ticket,
  Clock,
  ChevronLeft,
  ChevronRight,
  CircleDot,
  CheckCircle2,
  XCircle,
  Eye,
  Bell,
  BellOff,
  RefreshCw,
  ArrowRight,
  CircleDollarSign,
  UserPlus,
  ShoppingBag,
  Banknote,
  AlertCircle,
  Inbox,
  Dot,
} from 'lucide-react';

// ─── Helper Functions ────────────────────────────────────────────────────────

function toPersianNum(n: number | string): string {
  return n.toString().replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[parseInt(d)]);
}

function formatPrice(n: number): string {
  if (!n) return '۰';
  return Math.round(n).toLocaleString('fa-IR') + ' تومان';
}

function formatDate(d: string): string {
  try {
    return new Date(d).toLocaleDateString('fa-IR');
  } catch {
    return d;
  }
}

// ─── Shared Animation Wrapper ───────────────────────────────────────────────

function FadeIn({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {children}
    </motion.div>
  );
}

// ─── Loading Skeleton ────────────────────────────────────────────────────────

function CardSkeleton() {
  return <Skeleton className="h-32 w-full rounded-xl" />;
}

function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-12 w-full rounded-md" />
      ))}
    </div>
  );
}

function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div dir="rtl" className="flex flex-col items-center justify-center py-16 text-center">
      <AlertCircle className="mb-4 h-12 w-12 text-red-400" />
      <p className="mb-4 text-gray-600">{message}</p>
      {onRetry && (
        <Button variant="outline" onClick={onRetry} className="gap-2">
          <RefreshCw className="h-4 w-4" />
          تلاش مجدد
        </Button>
      )}
    </div>
  );
}

function EmptyState({ icon: Icon, message }: { icon: React.ElementType; message: string }) {
  return (
    <div dir="rtl" className="flex flex-col items-center justify-center py-16 text-center">
      <Icon className="mb-4 h-12 w-12 text-gray-300" />
      <p className="text-gray-500">{message}</p>
    </div>
  );
}

// ─── Status Badge Helper ────────────────────────────────────────────────────

function TicketStatusBadge({ status }: { status: string }) {
  const config: Record<string, { label: string; className: string }> = {
    OPEN: { label: 'باز', className: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
    IN_PROGRESS: { label: 'در حال بررسی', className: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
    CLOSED: { label: 'بسته شده', className: 'bg-gray-100 text-gray-500 border-gray-200' },
  };
  const c = config[status] || { label: status, className: 'bg-gray-100 text-gray-500 border-gray-200' };
  return (
    <Badge variant="outline" className={c.className}>
      {c.label}
    </Badge>
  );
}

function PriorityBadge({ priority }: { priority: string }) {
  const config: Record<string, { label: string; className: string }> = {
    LOW: { label: 'کم', className: 'bg-blue-100 text-blue-700 border-blue-200' },
    MEDIUM: { label: 'متوسط', className: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
    HIGH: { label: 'زیاد', className: 'bg-orange-100 text-orange-700 border-orange-200' },
    CRITICAL: { label: 'بحرانی', className: 'bg-red-100 text-red-700 border-red-200' },
  };
  const c = config[priority] || { label: priority, className: 'bg-gray-100 text-gray-500' };
  return (
    <Badge variant="outline" className={c.className}>
      {c.label}
    </Badge>
  );
}

function TransactionTypeBadge({ type }: { type: string }) {
  const config: Record<string, { label: string; className: string }> = {
    PURCHASE: { label: 'خرید', className: 'bg-blue-100 text-blue-700 border-blue-200' },
    COMMISSION: { label: 'کمیسیون', className: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
    WITHDRAWAL: { label: 'برداشت', className: 'bg-orange-100 text-orange-700 border-orange-200' },
    DEPOSIT: { label: 'واریز', className: 'bg-purple-100 text-purple-700 border-purple-200' },
  };
  const c = config[type] || { label: type, className: 'bg-gray-100 text-gray-500' };
  return (
    <Badge variant="outline" className={c.className}>
      {c.label}
    </Badge>
  );
}

function TransactionStatusBadge({ status }: { status: string }) {
  const config: Record<string, { label: string; className: string }> = {
    SUCCESS: { label: 'موفق', className: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
    PENDING: { label: 'در انتظار', className: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
    FAILED: { label: 'ناموفق', className: 'bg-red-100 text-red-700 border-red-200' },
    CANCELLED: { label: 'لغو شده', className: 'bg-gray-100 text-gray-500 border-gray-200' },
  };
  const c = config[status] || { label: status, className: 'bg-gray-100 text-gray-500' };
  return (
    <Badge variant="outline" className={c.className}>
      {c.label}
    </Badge>
  );
}

function StarRating({ rating, interactive, onChange }: { rating: number; interactive?: boolean; onChange?: (r: number) => void }) {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="flex gap-1" dir="ltr">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={!interactive}
          className={`${interactive ? 'cursor-pointer' : 'cursor-default'} transition-transform hover:scale-110`}
          onMouseEnter={() => interactive && setHovered(star)}
          onMouseLeave={() => interactive && setHovered(0)}
          onClick={() => interactive && onChange?.(star)}
        >
          <Star
            className={`h-5 w-5 ${
              star <= (hovered || rating)
                ? 'fill-yellow-400 text-yellow-400'
                : 'text-gray-300'
            }`}
          />
        </button>
      ))}
    </div>
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 1. UserDashboardView
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export function UserDashboardView() {
  const { user } = useAppStore();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [copied, setCopied] = useState(false);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await fetch('/api/user/dashboard');
      if (!res.ok) throw new Error();
      const json = await res.json();
      setData(json);
    } catch {
      setError(true);
      toast.error('خطا در دریافت اطلاعات داشبورد');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const handleCopyCode = async () => {
    const code = data?.referralCode || user?.referralCode || '';
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      toast.success('کد معرفی کپی شد');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('خطا در کپی کد معرفی');
    }
  };

  if (loading) {
    return (
      <FadeIn>
        <div dir="rtl" className="space-y-6">
          <CardSkeleton />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
          <CardSkeleton />
          <CardSkeleton />
        </div>
      </FadeIn>
    );
  }

  if (error) {
    return (
      <FadeIn>
        <ErrorState message="خطا در بارگذاری اطلاعات داشبورد" onRetry={fetchDashboard} />
      </FadeIn>
    );
  }

  const referralCode = data?.referralCode || user?.referralCode || '';
  const stats = {
    balance: data?.balance ?? 0,
    totalEarnings: data?.totalEarnings ?? 0,
    referralCount: data?.referralCount ?? 0,
    commissionRate: data?.commissionRate ?? 0,
  };
  const recentTransactions = data?.recentTransactions || [];
  const recentReferrals = data?.recentReferrals || [];

  const statCards = [
    {
      label: 'موجودی',
      value: formatPrice(stats.balance),
      icon: Wallet,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
    },
    {
      label: 'کل درآمد',
      value: formatPrice(stats.totalEarnings),
      icon: TrendingUp,
      color: 'text-teal-600',
      bg: 'bg-teal-50',
    },
    {
      label: 'تعداد معرفی',
      value: toPersianNum(stats.referralCount) + ' نفر',
      icon: Users,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
    },
    {
      label: 'درصد کمیسیون',
      value: toPersianNum(stats.commissionRate) + '٪',
      icon: Percent,
      color: 'text-purple-600',
      bg: 'bg-purple-50',
    },
  ];

  return (
    <FadeIn>
      <div dir="rtl" className="space-y-6">
        {/* Welcome Card */}
        <Card className="border-emerald-100 bg-gradient-to-l from-emerald-50 to-teal-50">
          <CardContent className="pt-6">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-xl font-bold text-gray-800">
                  سلام، {user?.name || 'کاربر'} عزیز 👋
                </h2>
                <p className="mt-1 text-gray-500">به پنل کاربری خود خوش آمدید</p>
              </div>
              {referralCode && (
                <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-white px-5 py-3 shadow-sm">
                  <div>
                    <p className="text-xs text-gray-400">کد معرفی شما</p>
                    <p className="text-lg font-bold tracking-wider text-emerald-700">{referralCode}</p>
                  </div>
                  <Button
                    size="icon"
                    variant="outline"
                    className="h-9 w-9 border-emerald-200 text-emerald-600 hover:bg-emerald-50"
                    onClick={handleCopyCode}
                  >
                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Stat Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map((card) => (
            <Card key={card.label} className="transition-shadow hover:shadow-md">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">{card.label}</p>
                    <p className="mt-1 text-lg font-bold text-gray-800">{card.value}</p>
                  </div>
                  <div className={`rounded-xl p-3 ${card.bg}`}>
                    <card.icon className={`h-6 w-6 ${card.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Recent Transactions */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base font-bold text-gray-800">آخرین تراکنش‌ها</CardTitle>
            <Button
              variant="ghost"
              size="sm"
              className="text-emerald-600 hover:text-emerald-700"
              onClick={() => useAppStore.getState().setView('user-transactions')}
            >
              مشاهده همه
              <ArrowLeft className="mr-1 h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            {recentTransactions.length === 0 ? (
              <EmptyState icon={ShoppingBag} message="هنوز تراکنشی ثبت نشده است" />
            ) : (
              <div className="space-y-3">
                {recentTransactions.map((tx: any, i: number) => (
                  <div
                    key={tx.id || i}
                    className="flex items-center justify-between rounded-lg border border-gray-100 p-3 transition-colors hover:bg-gray-50"
                  >
                    <div className="flex items-center gap-3">
                      <div className="rounded-lg bg-gray-100 p-2">
                        {tx.type === 'COMMISSION' ? (
                          <TrendingUp className="h-4 w-4 text-emerald-600" />
                        ) : tx.type === 'WITHDRAWAL' ? (
                          <Banknote className="h-4 w-4 text-orange-600" />
                        ) : (
                          <ShoppingBag className="h-4 w-4 text-blue-600" />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-700">{tx.description || tx.type}</p>
                        <p className="text-xs text-gray-400">{formatDate(tx.createdAt)}</p>
                      </div>
                    </div>
                    <div className="text-left">
                      <p
                        className={`text-sm font-bold ${
                          tx.type === 'COMMISSION' || tx.type === 'DEPOSIT'
                            ? 'text-emerald-600'
                            : 'text-red-500'
                        }`}
                      >
                        {tx.type === 'COMMISSION' || tx.type === 'DEPOSIT' ? '+' : '-'}
                        {formatPrice(tx.amount)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Referrals */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base font-bold text-gray-800">آخرین معرفی‌ها</CardTitle>
            <Button
              variant="ghost"
              size="sm"
              className="text-emerald-600 hover:text-emerald-700"
              onClick={() => useAppStore.getState().setView('user-referral')}
            >
              مشاهده همه
              <ArrowLeft className="mr-1 h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            {recentReferrals.length === 0 ? (
              <EmptyState icon={UserPlus} message="هنوز کسی را معرفی نکرده‌اید" />
            ) : (
              <div className="space-y-3">
                {recentReferrals.map((ref: any, i: number) => (
                  <div
                    key={ref.id || i}
                    className="flex items-center justify-between rounded-lg border border-gray-100 p-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-700">
                        {(ref.name || '?')[0]}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-700">{ref.name || 'نامشخص'}</p>
                        <p className="text-xs text-gray-400">{formatDate(ref.createdAt || ref.joinDate)}</p>
                      </div>
                    </div>
                    <Badge
                      variant="outline"
                      className={
                        ref.isActive
                          ? 'bg-emerald-100 text-emerald-700 border-emerald-200'
                          : 'bg-gray-100 text-gray-500 border-gray-200'
                      }
                    >
                      {ref.isActive ? 'فعال' : 'غیرفعال'}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </FadeIn>
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 2. UserReferralView
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export function UserReferralView() {
  const { user } = useAppStore();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [copied, setCopied] = useState(false);

  const fetchReferral = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await fetch('/api/user/referral');
      if (!res.ok) throw new Error();
      const json = await res.json();
      setData(json);
    } catch {
      setError(true);
      toast.error('خطا در دریافت اطلاعات معرفی');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReferral();
  }, [fetchReferral]);

  const handleCopyCode = async () => {
    const code = data?.referralCode || user?.referralCode || '';
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      toast.success('کد معرفی کپی شد');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('خطا در کپی کد معرفی');
    }
  };

  if (loading) {
    return (
      <FadeIn>
        <div dir="rtl" className="space-y-6">
          <Skeleton className="h-48 w-full rounded-xl" />
          <Skeleton className="h-20 w-full rounded-xl" />
          <TableSkeleton rows={5} />
        </div>
      </FadeIn>
    );
  }

  if (error) {
    return (
      <FadeIn>
        <ErrorState message="خطا در بارگذاری اطلاعات معرفی" onRetry={fetchReferral} />
      </FadeIn>
    );
  }

  const referralCode = data?.referralCode || user?.referralCode || '';
  const referrals = data?.referrals || [];
  const totalEarnings = data?.totalEarnings ?? 0;

  return (
    <FadeIn>
      <div dir="rtl" className="space-y-6">
        {/* Referral Code Card */}
        <Card className="border-emerald-200 bg-gradient-to-l from-emerald-500 to-teal-600">
          <CardContent className="py-10">
            <div className="flex flex-col items-center gap-6 text-center">
              <div className="rounded-full bg-white/20 p-4">
                <Users className="h-10 w-10 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">کد معرفی شما</h2>
                <p className="mt-1 text-emerald-100">
                  این کد را به دوستان خود بدهید تا از خرید آن‌ها کمیسیون دریافت کنید
                </p>
              </div>
              <div className="flex items-center gap-3 rounded-xl border-2 border-white/30 bg-white/10 px-8 py-4 backdrop-blur-sm">
                <span className="text-2xl font-bold tracking-widest text-white">{referralCode}</span>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-10 w-10 text-white hover:bg-white/20"
                  onClick={handleCopyCode}
                >
                  {copied ? <Check className="h-5 w-5" /> : <Copy className="h-5 w-5" />}
                </Button>
              </div>
              <div className="flex gap-8">
                <div className="text-center">
                  <p className="text-2xl font-bold text-white">{toPersianNum(referrals.length)}</p>
                  <p className="text-sm text-emerald-100">تعداد معرفی‌ها</p>
                </div>
                <Separator orientation="vertical" className="h-12 bg-white/30" />
                <div className="text-center">
                  <p className="text-2xl font-bold text-white">{formatPrice(totalEarnings)}</p>
                  <p className="text-sm text-emerald-100">کل درآمد از معرفی</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Share Explanation */}
        <Card>
          <CardContent className="pt-6">
            <h3 className="mb-3 text-base font-bold text-gray-800">نحوه استفاده از کد معرفی</h3>
            <div className="space-y-3 text-sm text-gray-600">
              <div className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-700">
                  {toPersianNum(1)}
                </span>
                <p>کد معرفی خود را از بخش بالا کپی کنید.</p>
              </div>
              <div className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-700">
                  {toPersianNum(2)}
                </span>
                <p>کد را به دوستان و آشنایان خود ارسال کنید.</p>
              </div>
              <div className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-700">
                  {toPersianNum(3)}
                </span>
                <p>هر زمان که دوستان شما با این کد ثبت‌نام و خرید کنند، درصدی از مبلغ خرید به عنوان کمیسیون به حساب شما واریز می‌شود.</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Referred Users List */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-bold text-gray-800">لیست کاربران معرفی‌شده</CardTitle>
          </CardHeader>
          <CardContent>
            {referrals.length === 0 ? (
              <EmptyState icon={UserPlus} message="هنوز کسی را معرفی نکرده‌اید" />
            ) : (
              <div className="space-y-3">
                {referrals.map((ref: any, i: number) => (
                  <div
                    key={ref.id || i}
                    className="flex items-center justify-between rounded-lg border border-gray-100 p-4 transition-colors hover:bg-gray-50"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-700">
                        {(ref.name || '?')[0]}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-800">{ref.name || 'نامشخص'}</p>
                        <p className="text-xs text-gray-400">
                          تاریخ عضویت: {formatDate(ref.createdAt || ref.joinDate)}
                        </p>
                      </div>
                    </div>
                    <Badge
                      variant="outline"
                      className={
                        ref.isActive
                          ? 'bg-emerald-100 text-emerald-700 border-emerald-200'
                          : 'bg-gray-100 text-gray-500 border-gray-200'
                      }
                    >
                      {ref.isActive ? 'فعال' : 'غیرفعال'}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </FadeIn>
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 3. UserTransactionsView
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export function UserTransactionsView() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [typeFilter, setTypeFilter] = useState('all');

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const params = new URLSearchParams({ page: String(page), limit: '20' });
      if (typeFilter !== 'all') params.set('type', typeFilter);
      const res = await fetch(`/api/user/transactions?${params}`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      setTransactions(data.transactions || data.data || []);
      setTotalPages(data.totalPages || Math.ceil((data.total || 0) / 20) || 1);
    } catch {
      setError(true);
      toast.error('خطا در دریافت تراکنش‌ها');
    } finally {
      setLoading(false);
    }
  }, [page, typeFilter]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const tabs = [
    { value: 'all', label: 'همه' },
    { value: 'PURCHASE', label: 'خرید' },
    { value: 'COMMISSION', label: 'کمیسیون' },
    { value: 'WITHDRAWAL', label: 'برداشت' },
  ];

  return (
    <FadeIn>
      <div dir="rtl" className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-bold text-gray-800">تراکنش‌های من</CardTitle>
          </CardHeader>
          <CardContent>
            {/* Type Filter Tabs */}
            <Tabs value={typeFilter} onValueChange={(v) => { setTypeFilter(v); setPage(1); }}>
              <TabsList className="mb-4">
                {tabs.map((tab) => (
                  <TabsTrigger key={tab.value} value={tab.value}>
                    {tab.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>

            {loading ? (
              <TableSkeleton rows={6} />
            ) : error ? (
              <ErrorState message="خطا در دریافت تراکنش‌ها" onRetry={fetchTransactions} />
            ) : transactions.length === 0 ? (
              <EmptyState icon={ShoppingBag} message="تراکنشی یافت نشد" />
            ) : (
              <>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-right">نوع</TableHead>
                        <TableHead className="text-right">مبلغ</TableHead>
                        <TableHead className="text-right">توضیحات</TableHead>
                        <TableHead className="text-right">وضعیت</TableHead>
                        <TableHead className="text-right">تاریخ</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {transactions.map((tx: any, i: number) => (
                        <TableRow key={tx.id || i}>
                          <TableCell>
                            <TransactionTypeBadge type={tx.type} />
                          </TableCell>
                          <TableCell>
                            <span
                              className={`font-semibold ${
                                tx.type === 'COMMISSION' || tx.type === 'DEPOSIT'
                                  ? 'text-emerald-600'
                                  : 'text-red-500'
                              }`}
                            >
                              {tx.type === 'COMMISSION' || tx.type === 'DEPOSIT' ? '+' : '-'}
                              {formatPrice(tx.amount)}
                            </span>
                          </TableCell>
                          <TableCell className="max-w-[200px] truncate text-gray-600">
                            {tx.description || '—'}
                          </TableCell>
                          <TableCell>
                            <TransactionStatusBadge status={tx.status} />
                          </TableCell>
                          <TableCell className="text-gray-500">
                            {formatDate(tx.createdAt)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="mt-4 flex items-center justify-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page >= totalPages}
                      onClick={() => setPage((p) => p + 1)}
                    >
                      <ArrowRight className="ml-1 h-4 w-4" />
                      بعدی
                    </Button>
                    <span className="text-sm text-gray-500">
                      صفحه {toPersianNum(page)} از {toPersianNum(totalPages)}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => p - 1)}
                    >
                      قبلی
                      <ArrowLeft className="mr-1 h-4 w-4" />
                    </Button>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </FadeIn>
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 4. UserTicketsView
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export function UserTicketsView() {
  const { setView, setSelectedTicketId } = useAppStore();
  const [tickets, setTickets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({ subject: '', message: '', priority: 'MEDIUM' });
  const [submitting, setSubmitting] = useState(false);

  const fetchTickets = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await fetch('/api/user/tickets');
      if (!res.ok) throw new Error();
      const data = await res.json();
      setTickets(data.tickets || data.data || []);
    } catch {
      setError(true);
      toast.error('خطا در دریافت تیکت‌ها');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  const handleSubmit = async () => {
    if (!form.subject.trim()) {
      toast.error('لطفاً موضوع تیکت را وارد کنید');
      return;
    }
    if (!form.message.trim()) {
      toast.error('لطفاً پیام تیکت را وارد کنید');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/user/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: form.subject,
          message: form.message,
          priority: form.priority,
        }),
      });
      if (!res.ok) throw new Error();
      toast.success('تیکت با موفقیت ایجاد شد');
      setDialogOpen(false);
      setForm({ subject: '', message: '', priority: 'MEDIUM' });
      fetchTickets();
    } catch {
      toast.error('خطا در ایجاد تیکت');
    } finally {
      setSubmitting(false);
    }
  };

  const openTicketDetail = (ticketId: string) => {
    setSelectedTicketId(ticketId);
    setView('user-ticket-detail');
  };

  return (
    <FadeIn>
      <div dir="rtl" className="space-y-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base font-bold text-gray-800">تیکت‌های پشتیبانی</CardTitle>
            <Button
              className="gap-2 bg-emerald-600 hover:bg-emerald-700"
              onClick={() => setDialogOpen(true)}
            >
              <Plus className="h-4 w-4" />
              ایجاد تیکت جدید
            </Button>
          </CardHeader>
          <CardContent>
            {loading ? (
              <TableSkeleton rows={5} />
            ) : error ? (
              <ErrorState message="خطا در دریافت تیکت‌ها" onRetry={fetchTickets} />
            ) : tickets.length === 0 ? (
              <EmptyState icon={Ticket} message="تیکتی ثبت نشده است" />
            ) : (
              <div className="space-y-3">
                {tickets.map((ticket: any) => (
                  <div
                    key={ticket.id}
                    onClick={() => openTicketDetail(ticket.id)}
                    className="flex cursor-pointer items-center justify-between rounded-lg border border-gray-100 p-4 transition-all hover:border-emerald-200 hover:bg-emerald-50/50"
                  >
                    <div className="flex items-center gap-3">
                      <div className="rounded-lg bg-emerald-50 p-2">
                        <MessageSquare className="h-5 w-5 text-emerald-600" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800">{ticket.subject}</p>
                        <div className="mt-1 flex items-center gap-3 text-xs text-gray-400">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatDate(ticket.createdAt)}
                          </span>
                          {ticket.messageCount !== undefined && (
                            <span className="flex items-center gap-1">
                              <MessageSquare className="h-3 w-3" />
                              {toPersianNum(ticket.messageCount)} پیام
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <PriorityBadge priority={ticket.priority} />
                      <TicketStatusBadge status={ticket.status} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* New Ticket Dialog */}
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-right">ایجاد تیکت جدید</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>موضوع</Label>
                <Input
                  placeholder="موضوع تیکت خود را وارد کنید"
                  value={form.subject}
                  onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label>اولویت</Label>
                <Select
                  value={form.priority}
                  onValueChange={(v) => setForm((f) => ({ ...f, priority: v }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="LOW">کم</SelectItem>
                    <SelectItem value="MEDIUM">متوسط</SelectItem>
                    <SelectItem value="HIGH">زیاد</SelectItem>
                    <SelectItem value="CRITICAL">بحرانی</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>پیام</Label>
                <Textarea
                  placeholder="توضیحات مشکل یا سوال خود را بنویسید..."
                  rows={5}
                  value={form.message}
                  onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                />
              </div>
            </div>
            <DialogFooter className="gap-2">
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                انصراف
              </Button>
              <Button
                className="bg-emerald-600 hover:bg-emerald-700"
                onClick={handleSubmit}
                disabled={submitting}
              >
                {submitting ? 'در حال ارسال...' : 'ارسال تیکت'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </FadeIn>
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 5. UserTicketDetailView
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export function UserTicketDetailView() {
  const { selectedTicketId, setView } = useAppStore();
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);
  const [ticketInfo, setTicketInfo] = useState<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const fetchMessages = useCallback(async () => {
    if (!selectedTicketId) return;
    setLoading(true);
    setError(false);
    try {
      const res = await fetch(`/api/user/ticket-messages?ticketId=${selectedTicketId}`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      setMessages(data.messages || data.data || []);
      if (data.ticket) setTicketInfo(data.ticket);
      else if (data.messages?.[0]?.ticket) setTicketInfo(data.messages[0].ticket);
    } catch {
      setError(true);
      toast.error('خطا در دریافت پیام‌ها');
    } finally {
      setLoading(false);
    }
  }, [selectedTicketId]);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendReply = async () => {
    if (!reply.trim()) {
      toast.error('لطفاً پیام خود را وارد کنید');
      return;
    }
    if (!selectedTicketId) return;
    setSending(true);
    try {
      const res = await fetch('/api/user/ticket-messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticketId: selectedTicketId, message: reply }),
      });
      if (!res.ok) throw new Error();
      toast.success('پیام ارسال شد');
      setReply('');
      fetchMessages();
    } catch {
      toast.error('خطا در ارسال پیام');
    } finally {
      setSending(false);
    }
  };

  if (!selectedTicketId) {
    return (
      <FadeIn>
        <ErrorState message="تیکت مشخص نشده است" />
      </FadeIn>
    );
  }

  return (
    <FadeIn>
      <div dir="rtl" className="flex h-full flex-col">
        {/* Header */}
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => setView('user-tickets')}>
              <ArrowRight className="h-5 w-5" />
            </Button>
            <div>
              <h2 className="text-lg font-bold text-gray-800">
                {ticketInfo?.subject || 'جزئیات تیکت'}
              </h2>
              <div className="mt-1 flex items-center gap-2">
                {ticketInfo?.status && <TicketStatusBadge status={ticketInfo.status} />}
                {ticketInfo?.priority && <PriorityBadge priority={ticketInfo.priority} />}
              </div>
            </div>
          </div>
        </div>

        {/* Messages Area */}
        <Card className="flex flex-1 flex-col">
          <ScrollArea className="flex-1 p-4">
            {loading ? (
              <div className="space-y-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className={`flex ${i % 2 === 0 ? 'justify-start' : 'justify-end'}`}>
                    <Skeleton className="h-16 w-3/4 rounded-xl" />
                  </div>
                ))}
              </div>
            ) : error ? (
              <ErrorState message="خطا در دریافت پیام‌ها" onRetry={fetchMessages} />
            ) : messages.length === 0 ? (
              <EmptyState icon={MessageSquare} message="هنوز پیامی ارسال نشده است" />
            ) : (
              <div className="space-y-4">
                {messages.map((msg: any, i: number) => {
                  const isUser = msg.senderType === 'USER' || msg.senderType === 'user' || !msg.isAdmin;
                  return (
                    <div
                      key={msg.id || i}
                      className={`flex ${isUser ? 'justify-start' : 'justify-end'}`}
                    >
                      <div
                        className={`max-w-[75%] rounded-2xl px-4 py-3 ${
                          isUser
                            ? 'rounded-br-sm bg-emerald-50 border border-emerald-100'
                            : 'rounded-bl-sm bg-gray-100 border border-gray-200'
                        }`}
                      >
                        <p className={`text-sm ${isUser ? 'text-gray-800' : 'text-gray-700'}`}>
                          {msg.message || msg.content}
                        </p>
                        <p className={`mt-1 text-xs ${isUser ? 'text-emerald-400' : 'text-gray-400'}`}>
                          {formatDate(msg.createdAt)}
                          {isUser ? '' : ' • پشتیبانی'}
                        </p>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>
            )}
          </ScrollArea>

          {/* Reply Input */}
          <div className="border-t border-gray-100 p-4">
            {ticketInfo?.status === 'CLOSED' ? (
              <div className="text-center text-sm text-gray-400">
                این تیکت بسته شده و امکان ارسال پیام وجود ندارد.
              </div>
            ) : (
              <div className="flex gap-2">
                <Input
                  placeholder="پیام خود را بنویسید..."
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendReply();
                    }
                  }}
                  className="flex-1"
                />
                <Button
                  className="bg-emerald-600 hover:bg-emerald-700"
                  onClick={handleSendReply}
                  disabled={sending || !reply.trim()}
                >
                  {sending ? (
                    <RefreshCw className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                </Button>
              </div>
            )}
          </div>
        </Card>
      </div>
    </FadeIn>
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 6. UserMessagesView
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export function UserMessagesView() {
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);

  const fetchMessages = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await fetch('/api/user/messages');
      if (!res.ok) throw new Error();
      const data = await res.json();
      setMessages(data.messages || data.data || []);
    } catch {
      setError(true);
      toast.error('خطا در دریافت پیام‌ها');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  const handleMarkAllRead = async () => {
    setMarkingAll(true);
    try {
      const res = await fetch('/api/user/messages', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      if (!res.ok) throw new Error();
      toast.success('همه پیام‌ها خوانده شد');
      fetchMessages();
    } catch {
      toast.error('خطا در علامت‌گذاری پیام‌ها');
    } finally {
      setMarkingAll(false);
    }
  };

  const unreadCount = messages.filter((m) => !m.isRead).length;

  return (
    <FadeIn>
      <div dir="rtl" className="space-y-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div className="flex items-center gap-3">
              <CardTitle className="text-base font-bold text-gray-800">پیام‌ها و اعلان‌ها</CardTitle>
              {unreadCount > 0 && (
                <Badge className="bg-emerald-600 hover:bg-emerald-700">
                  {toPersianNum(unreadCount)} خوانده‌نشده
                </Badge>
              )}
            </div>
            {unreadCount > 0 && (
              <Button
                variant="outline"
                size="sm"
                className="gap-2 text-emerald-600 hover:text-emerald-700"
                onClick={handleMarkAllRead}
                disabled={markingAll}
              >
                {markingAll ? (
                  <RefreshCw className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )}
                خواندن همه
              </Button>
            )}
          </CardHeader>
          <CardContent>
            {loading ? (
              <TableSkeleton rows={6} />
            ) : error ? (
              <ErrorState message="خطا در دریافت پیام‌ها" onRetry={fetchMessages} />
            ) : messages.length === 0 ? (
              <EmptyState icon={Inbox} message="پیامی وجود ندارد" />
            ) : (
              <div className="space-y-2">
                {messages.map((msg: any, i: number) => (
                  <div
                    key={msg.id || i}
                    className={`flex items-start gap-3 rounded-lg border p-4 transition-colors ${
                      msg.isRead
                        ? 'border-gray-100 bg-white'
                        : 'border-emerald-200 bg-emerald-50/50'
                    }`}
                  >
                    <div className={`mt-0.5 rounded-full p-2 ${msg.isRead ? 'bg-gray-100' : 'bg-emerald-100'}`}>
                      {msg.isRead ? (
                        <BellOff className="h-4 w-4 text-gray-400" />
                      ) : (
                        <Bell className="h-4 w-4 text-emerald-600" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h4
                          className={`text-sm font-semibold ${
                            msg.isRead ? 'text-gray-600' : 'text-gray-800'
                          }`}
                        >
                          {msg.title}
                          {!msg.isRead && (
                            <Dot className="mr-1 inline h-2 w-2 fill-emerald-500 text-emerald-500" />
                          )}
                        </h4>
                        <span className="text-xs text-gray-400">{formatDate(msg.createdAt)}</span>
                      </div>
                      <p className="mt-1 text-sm text-gray-500 leading-relaxed">
                        {msg.content || msg.body || ''}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </FadeIn>
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 7. UserReviewsView
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export function UserReviewsView() {
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [form, setForm] = useState({ title: '', content: '', rating: 0 });
  const [submitting, setSubmitting] = useState(false);

  const fetchReviews = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await fetch('/api/user/reviews');
      if (!res.ok) throw new Error();
      const data = await res.json();
      setReviews(data.reviews || data.data || []);
    } catch {
      setError(true);
      toast.error('خطا در دریافت نظرات');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const handleSubmitReview = async () => {
    if (!form.title.trim()) {
      toast.error('لطفاً عنوان نظر را وارد کنید');
      return;
    }
    if (!form.content.trim()) {
      toast.error('لطفاً متن نظر را وارد کنید');
      return;
    }
    if (form.rating === 0) {
      toast.error('لطفاً امتیاز خود را انتخاب کنید');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/user/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: form.title,
          content: form.content,
          rating: form.rating,
        }),
      });
      if (!res.ok) throw new Error();
      toast.success('نظر شما با موفقیت ثبت شد و پس از تأیید نمایش داده می‌شود');
      setForm({ title: '', content: '', rating: 0 });
      fetchReviews();
    } catch {
      toast.error('خطا در ثبت نظر');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <FadeIn>
      <div dir="rtl" className="space-y-6">
        {/* Submit Review Form */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-bold text-gray-800">ثبت نظر جدید</CardTitle>
            <CardDescription>نظر خود را درباره خدمات ما بنویسید</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>عنوان</Label>
                <Input
                  placeholder="عنوان نظر خود را وارد کنید"
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label>امتیاز</Label>
                <StarRating
                  rating={form.rating}
                  interactive
                  onChange={(r) => setForm((f) => ({ ...f, rating: r }))}
                />
              </div>
              <div className="space-y-2">
                <Label>متن نظر</Label>
                <Textarea
                  placeholder="نظر خود را بنویسید..."
                  rows={4}
                  value={form.content}
                  onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
                />
              </div>
              <Button
                className="w-full bg-emerald-600 hover:bg-emerald-700 sm:w-auto"
                onClick={handleSubmitReview}
                disabled={submitting}
              >
                {submitting ? 'در حال ثبت...' : 'ثبت نظر'}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Approved Reviews List */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-bold text-gray-800">نظرات کاربران</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="space-y-2">
                    <Skeleton className="h-5 w-40" />
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-16 w-full" />
                  </div>
                ))}
              </div>
            ) : error ? (
              <ErrorState message="خطا در دریافت نظرات" onRetry={fetchReviews} />
            ) : reviews.length === 0 ? (
              <EmptyState icon={MessageSquare} message="هنوز نظری ثبت نشده است" />
            ) : (
              <div className="space-y-6">
                {reviews.map((review: any, i: number) => (
                  <div
                    key={review.id || i}
                    className="rounded-lg border border-gray-100 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-700">
                          {(review.userName || review.user?.name || '?')[0]}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-800">
                            {review.userName || review.user?.name || 'کاربر'}
                          </p>
                          <p className="text-xs text-gray-400">{formatDate(review.createdAt)}</p>
                        </div>
                      </div>
                      <StarRating rating={review.rating || 0} />
                    </div>
                    <h4 className="mt-3 font-semibold text-gray-700">{review.title}</h4>
                    <p className="mt-1 text-sm leading-relaxed text-gray-600">{review.content}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </FadeIn>
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 8. UserWithdrawView
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export function UserWithdrawView() {
  const [balance, setBalance] = useState(0);
  const [amount, setAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await fetch('/api/user/dashboard');
      if (!res.ok) throw new Error();
      const data = await res.json();
      setBalance(data.balance ?? 0);
      setWithdrawals(data.withdrawals || data.recentWithdrawals || []);
    } catch {
      setError(true);
      toast.error('خطا در دریافت اطلاعات');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleWithdraw = async () => {
    const numAmount = Number(amount);
    if (!numAmount || numAmount <= 0) {
      toast.error('لطفاً مبلغ معتبری وارد کنید');
      return;
    }
    if (numAmount > balance) {
      toast.error('مبلغ درخواستی بیشتر از موجودی شماست');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/user/withdraw', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: numAmount }),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || 'خطا');
      }
      toast.success('درخواست برداشت با موفقیت ثبت شد');
      setAmount('');
      fetchData();
    } catch (err: any) {
      toast.error(err?.message || 'خطا در ثبت درخواست برداشت');
    } finally {
      setSubmitting(false);
    }
  };

  const setMaxAmount = () => {
    setAmount(String(balance));
  };

  if (loading) {
    return (
      <FadeIn>
        <div dir="rtl" className="space-y-6">
          <Skeleton className="h-40 w-full rounded-xl" />
          <Skeleton className="h-60 w-full rounded-xl" />
        </div>
      </FadeIn>
    );
  }

  if (error) {
    return (
      <FadeIn>
        <ErrorState message="خطا در دریافت اطلاعات" onRetry={fetchData} />
      </FadeIn>
    );
  }

  return (
    <FadeIn>
      <div dir="rtl" className="space-y-6">
        {/* Balance Card */}
        <Card className="border-emerald-100 bg-gradient-to-l from-emerald-50 to-teal-50">
          <CardContent className="py-8">
            <div className="flex flex-col items-center gap-3 text-center">
              <div className="rounded-full bg-emerald-100 p-3">
                <CircleDollarSign className="h-8 w-8 text-emerald-600" />
              </div>
              <p className="text-sm text-gray-500">موجودی قابل برداشت</p>
              <p className="text-3xl font-bold text-emerald-700">{formatPrice(balance)}</p>
            </div>
          </CardContent>
        </Card>

        {/* Withdraw Form */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-bold text-gray-800">درخواست برداشت</CardTitle>
            <CardDescription>مبلغ مورد نظر خود را برای برداشت وارد کنید</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>مبلغ برداشت (تومان)</Label>
                <div className="flex gap-2">
                  <Input
                    type="number"
                    placeholder="مبلغ را وارد کنید"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="flex-1 text-left"
                    dir="ltr"
                    min="0"
                  />
                  <Button variant="outline" onClick={setMaxAmount}>
                    حداکثر
                  </Button>
                </div>
                {amount && Number(amount) > balance && (
                  <p className="text-xs text-red-500">مبلغ از موجودی بیشتر است</p>
                )}
              </div>
              <Button
                className="w-full bg-emerald-600 hover:bg-emerald-700 sm:w-auto"
                onClick={handleWithdraw}
                disabled={submitting || !amount || Number(amount) <= 0}
              >
                {submitting ? (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                    در حال پردازش...
                  </>
                ) : (
                  <>
                    <Banknote className="mr-2 h-4 w-4" />
                    ثبت درخواست برداشت
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Past Withdrawals */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-bold text-gray-800">سابقه برداشت‌ها</CardTitle>
          </CardHeader>
          <CardContent>
            {withdrawals.length === 0 ? (
              <EmptyState icon={Banknote} message="برداشتی ثبت نشده است" />
            ) : (
              <div className="space-y-3">
                {withdrawals.map((w: any, i: number) => (
                  <div
                    key={w.id || i}
                    className="flex items-center justify-between rounded-lg border border-gray-100 p-4"
                  >
                    <div className="flex items-center gap-3">
                      <div className="rounded-lg bg-orange-50 p-2">
                        <Banknote className="h-5 w-5 text-orange-600" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800">{formatPrice(w.amount)}</p>
                        <p className="text-xs text-gray-400">{formatDate(w.createdAt)}</p>
                      </div>
                    </div>
                    <TransactionStatusBadge status={w.status} />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </FadeIn>
  );
}
