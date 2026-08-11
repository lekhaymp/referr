'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { useAppStore } from '@/lib/store';
import type { View } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Search,
  Users,
  CreditCard,
  Percent,
  MessageSquare,
  Ticket,
  Star,
  FileText,
  Settings,
  Send,
  Edit,
  Check,
  X,
  Plus,
  ArrowRight,
  ArrowLeft,
  RefreshCw,
  CircleDot,
  Circle,
  CheckCircle2,
  Clock,
  Eye,
  Trash2,
  Save,
  UserCheck,
  UserX,
  Globe,
  ChevronLeft,
  ChevronRight,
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

// ─── Shared animation wrapper ───────────────────────────────────────────────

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

function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-12 w-full rounded-md" />
      ))}
    </div>
  );
}

// ─── 1. AdminUsersView ───────────────────────────────────────────────────────

export function AdminUsersView() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [editUser, setEditUser] = useState<any>(null);
  const [editForm, setEditForm] = useState({ name: '', isActive: true, commissionRate: 0, balance: 0 });
  const [saving, setSaving] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: '20' });
      if (search) params.set('search', search);
      if (statusFilter !== 'all') params.set('status', statusFilter);
      const res = await fetch(`/api/admin/users?${params}`);
      const data = await res.json();
      setUsers(data.users || data.data || []);
      setTotalPages(data.totalPages || Math.ceil((data.total || 0) / 20) || 1);
    } catch {
      toast.error('خطا در دریافت لیست کاربران');
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const openEdit = (user: any) => {
    setEditUser(user);
    setEditForm({
      name: user.name || '',
      isActive: user.isActive ?? true,
      commissionRate: user.commissionRate ?? 0,
      balance: user.balance ?? 0,
    });
  };

  const saveEdit = async () => {
    if (!editUser) return;
    setSaving(true);
    try {
      const res = await fetch('/api/admin/users', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: editUser.id,
          name: editForm.name,
          isActive: editForm.isActive,
          commissionRate: Number(editForm.commissionRate),
          balance: Number(editForm.balance),
        }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success('اطلاعات کاربر با موفقیت بروزرسانی شد');
        setEditUser(null);
        fetchUsers();
      } else {
        toast.error(data.error || 'خطا در بروزرسانی');
      }
    } catch {
      toast.error('خطا در ارتباط با سرور');
    } finally {
      setSaving(false);
    }
  };

  return (
    <FadeIn>
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Users className="h-6 w-6 text-teal-600" />
          <h2 className="text-xl font-bold text-right">مدیریت کاربران</h2>
        </div>

        <Card className="border-teal-100">
          <CardContent className="pt-6">
            <div className="flex flex-wrap gap-4 items-center mb-6">
              <div className="relative flex-1 min-w-[250px]">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="جستجوی نام یا شماره تلفن..."
                  value={search}
                  onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                  className="pr-10"
                />
              </div>
              <div className="flex gap-2">
                {[
                  { label: 'همه', value: 'all' },
                  { label: 'فعال', value: 'active' },
                  { label: 'غیرفعال', value: 'inactive' },
                  { label: 'آنلاین', value: 'online' },
                ].map((s) => (
                  <Button
                    key={s.value}
                    variant={statusFilter === s.value ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => { setStatusFilter(s.value); setPage(1); }}
                    className={statusFilter === s.value ? 'bg-teal-600 hover:bg-teal-700' : ''}
                  >
                    {s.label}
                  </Button>
                ))}
              </div>
              <Button variant="outline" size="icon" onClick={fetchUsers}>
                <RefreshCw className="h-4 w-4" />
              </Button>
            </div>

            {loading ? (
              <TableSkeleton rows={6} />
            ) : (
              <>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-right">نام</TableHead>
                      <TableHead className="text-right">شماره تلفن</TableHead>
                      <TableHead className="text-right">کد معرف</TableHead>
                      <TableHead className="text-right">نرخ کمیسیون</TableHead>
                      <TableHead className="text-right">موجودی</TableHead>
                      <TableHead className="text-right">کل درآمد</TableHead>
                      <TableHead className="text-right">وضعیت</TableHead>
                      <TableHead className="text-right">آنلاین</TableHead>
                      <TableHead className="text-right">عملیات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={9} className="text-center text-muted-foreground py-8">
                          کاربری یافت نشد
                        </TableCell>
                      </TableRow>
                    ) : (
                      users.map((user) => (
                        <TableRow key={user.id}>
                          <TableCell className="text-right font-medium">{user.name || '-'}</TableCell>
                          <TableCell className="text-right" dir="ltr">{toPersianNum(user.phone || '')}</TableCell>
                          <TableCell className="text-right font-mono text-teal-600">{user.referralCode || '-'}</TableCell>
                          <TableCell className="text-right">{toPersianNum(user.commissionRate ?? 0)}٪</TableCell>
                          <TableCell className="text-right">{formatPrice(user.balance ?? 0)}</TableCell>
                          <TableCell className="text-right">{formatPrice(user.totalEarnings ?? 0)}</TableCell>
                          <TableCell className="text-right">
                            <Badge
                              className={`${user.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}
                              variant="secondary"
                            >
                              {user.isActive ? 'فعال' : 'غیرفعال'}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            {user.isOnline ? (
                              <CircleDot className="h-4 w-4 text-emerald-500" />
                            ) : (
                              <Circle className="h-4 w-4 text-gray-300" />
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button variant="ghost" size="icon" onClick={() => openEdit(user)}>
                              <Edit className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>

                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page >= totalPages}
                      onClick={() => setPage((p) => p + 1)}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <span className="text-sm text-muted-foreground">
                      صفحه {toPersianNum(page)} از {toPersianNum(totalPages)}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => p - 1)}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>

        {/* Edit User Dialog */}
        <Dialog open={!!editUser} onOpenChange={(open) => !open && setEditUser(null)}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="text-right">ویرایش کاربر</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label className="text-right block mb-1">نام</Label>
                <Input
                  value={editForm.name}
                  onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label>وضعیت فعال</Label>
                <Switch
                  checked={editForm.isActive}
                  onCheckedChange={(v) => setEditForm((f) => ({ ...f, isActive: v }))}
                />
              </div>
              <div>
                <Label className="text-right block mb-1">نرخ کمیسیون (درصد)</Label>
                <Input
                  type="number"
                  value={editForm.commissionRate}
                  onChange={(e) => setEditForm((f) => ({ ...f, commissionRate: Number(e.target.value) }))}
                />
              </div>
              <div>
                <Label className="text-right block mb-1">موجودی (تومان)</Label>
                <Input
                  type="number"
                  value={editForm.balance}
                  onChange={(e) => setEditForm((f) => ({ ...f, balance: Number(e.target.value) }))}
                />
              </div>
            </div>
            <DialogFooter className="gap-2">
              <Button variant="outline" onClick={() => setEditUser(null)}>انصراف</Button>
              <Button className="bg-teal-600 hover:bg-teal-700" onClick={saveEdit} disabled={saving}>
                {saving ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                ذخیره
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </FadeIn>
  );
}

// ─── 2. AdminTransactionsView ───────────────────────────────────────────────

export function AdminTransactionsView() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [typeFilter, setTypeFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Add purchase form
  const [formUserId, setFormUserId] = useState('');
  const [formAmount, setFormAmount] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formRefCode, setFormRefCode] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showUserList, setShowUserList] = useState(false);

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: '20' });
      if (typeFilter !== 'all') params.set('type', typeFilter);
      const res = await fetch(`/api/admin/transactions?${params}`);
      const data = await res.json();
      setTransactions(data.transactions || data.data || []);
      setTotalPages(data.totalPages || Math.ceil((data.total || 0) / 20) || 1);
    } catch {
      toast.error('خطا در دریافت تراکنش‌ها');
    } finally {
      setLoading(false);
    }
  }, [page, typeFilter]);

  const fetchUsers = useCallback(async (q: string) => {
    try {
      const params = new URLSearchParams({ page: '1', limit: '20' });
      if (q) params.set('search', q);
      const res = await fetch(`/api/admin/users?${params}`);
      const data = await res.json();
      setUsers(data.users || data.data || []);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  useEffect(() => {
    fetchUsers(userSearch);
  }, [userSearch, fetchUsers]);

  const handleSubmitPurchase = async () => {
    if (!formUserId) {
      toast.error('لطفاً یک کاربر انتخاب کنید');
      return;
    }
    if (!formAmount || Number(formAmount) <= 0) {
      toast.error('لطفاً مبلغ خرید را وارد کنید');
      return;
    }
    setSubmitting(true);
    try {
      const body: any = {
        userId: formUserId,
        amount: Number(formAmount),
      };
      if (formDesc.trim()) body.description = formDesc.trim();
      if (formRefCode.trim()) body.referrerCode = formRefCode.trim();

      const res = await fetch('/api/admin/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success(`خرید با موفقیت ثبت شد. کمیسیون: ${formatPrice(data.commission ?? 0)}`);
        setFormUserId('');
        setFormAmount('');
        setFormDesc('');
        setFormRefCode('');
        fetchTransactions();
      } else {
        toast.error(data.error || 'خطا در ثبت خرید');
      }
    } catch {
      toast.error('خطا در ارتباط با سرور');
    } finally {
      setSubmitting(false);
    }
  };

  const selectedUser = users.find((u) => u.id === formUserId);

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'purchase': return 'خرید';
      case 'commission': return 'کمیسیون';
      case 'withdrawal': return 'برداشت';
      default: return type;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'purchase': return 'bg-blue-100 text-blue-700';
      case 'commission': return 'bg-emerald-100 text-emerald-700';
      case 'withdrawal': return 'bg-orange-100 text-orange-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <FadeIn>
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <CreditCard className="h-6 w-6 text-teal-600" />
          <h2 className="text-xl font-bold text-right">مدیریت تراکنش‌ها</h2>
        </div>

        <Tabs defaultValue="list" dir="rtl" className="w-full">
          <TabsList className="bg-teal-50">
            <TabsTrigger value="add">ثبت خرید جدید</TabsTrigger>
            <TabsTrigger value="list">لیست تراکنش‌ها</TabsTrigger>
          </TabsList>

          {/* Add Purchase Tab */}
          <TabsContent value="add">
            <Card className="border-teal-100">
              <CardHeader>
                <CardTitle className="text-right">ثبت خرید برای کاربر</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-right block mb-1">انتخاب کاربر</Label>
                  <div className="relative">
                    <Input
                      placeholder="جستجوی نام یا شماره تلفن..."
                      value={showUserList ? userSearch : (selectedUser ? `${selectedUser.name} - ${selectedUser.phone}` : '')}
                      onChange={(e) => { setUserSearch(e.target.value); setShowUserList(true); }}
                      onFocus={() => setShowUserList(true)}
                      className="text-right"
                    />
                    {showUserList && users.length > 0 && (
                      <div className="absolute z-10 top-full mt-1 w-full bg-white border rounded-md shadow-lg max-h-48 overflow-y-auto">
                        {users.map((u) => (
                          <button
                            key={u.id}
                            className="w-full text-right px-3 py-2 hover:bg-teal-50 text-sm transition-colors"
                            onClick={() => {
                              setFormUserId(u.id);
                              setShowUserList(false);
                            }}
                          >
                            {u.name} — {u.phone}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <div>
                  <Label className="text-right block mb-1">مبلغ خرید (تومان)</Label>
                  <Input
                    type="number"
                    placeholder="مثلاً ۵۰۰۰۰۰"
                    value={formAmount}
                    onChange={(e) => setFormAmount(e.target.value)}
                  />
                </div>
                <div>
                  <Label className="text-right block mb-1">توضیحات (اختیاری)</Label>
                  <Input
                    placeholder="توضیح خرید..."
                    value={formDesc}
                    onChange={(e) => setFormDesc(e.target.value)}
                  />
                </div>
                <div>
                  <Label className="text-right block mb-1">کد معرف (اختیاری)</Label>
                  <Input
                    placeholder="اگر کد معرفی دیگری هست وارد کنید..."
                    value={formRefCode}
                    onChange={(e) => setFormRefCode(e.target.value)}
                  />
                </div>
                <Button
                  className="bg-teal-600 hover:bg-teal-700"
                  onClick={handleSubmitPurchase}
                  disabled={submitting}
                >
                  {submitting ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                  ثبت خرید
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Transaction List Tab */}
          <TabsContent value="list">
            <Card className="border-teal-100">
              <CardContent className="pt-6">
                <div className="flex flex-wrap gap-2 mb-4">
                  {[
                    { label: 'همه', value: 'all' },
                    { label: 'خرید', value: 'purchase' },
                    { label: 'کمیسیون', value: 'commission' },
                    { label: 'برداشت', value: 'withdrawal' },
                  ].map((t) => (
                    <Button
                      key={t.value}
                      variant={typeFilter === t.value ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => { setTypeFilter(t.value); setPage(1); }}
                      className={typeFilter === t.value ? 'bg-teal-600 hover:bg-teal-700' : ''}
                    >
                      {t.label}
                    </Button>
                  ))}
                </div>

                {loading ? (
                  <TableSkeleton rows={6} />
                ) : (
                  <>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="text-right">کاربر</TableHead>
                          <TableHead className="text-right">نوع</TableHead>
                          <TableHead className="text-right">مبلغ</TableHead>
                          <TableHead className="text-right">کمیسیون</TableHead>
                          <TableHead className="text-right">وضعیت</TableHead>
                          <TableHead className="text-right">تاریخ</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {transactions.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                              تراکنشی یافت نشد
                            </TableCell>
                          </TableRow>
                        ) : (
                          transactions.map((tx) => (
                            <TableRow key={tx.id}>
                              <TableCell className="text-right font-medium">{tx.userName || tx.user?.name || '-'}</TableCell>
                              <TableCell className="text-right">
                                <Badge className={getTypeColor(tx.type)} variant="secondary">
                                  {getTypeLabel(tx.type)}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-right">{formatPrice(tx.amount)}</TableCell>
                              <TableCell className="text-right">{formatPrice(tx.commission ?? 0)}</TableCell>
                              <TableCell className="text-right">
                                <Badge
                                  className={`${tx.status === 'SUCCESS' || tx.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-700' : tx.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}
                                  variant="secondary"
                                >
                                  {tx.status === 'SUCCESS' || tx.status === 'COMPLETED' ? 'موفق' : tx.status === 'PENDING' ? 'در انتظار' : 'ناموفق'}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-right">{formatDate(tx.createdAt)}</TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>

                    {totalPages > 1 && (
                      <div className="flex items-center justify-center gap-2 mt-4">
                        <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
                          <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <span className="text-sm text-muted-foreground">
                          صفحه {toPersianNum(page)} از {toPersianNum(totalPages)}
                        </span>
                        <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </FadeIn>
  );
}

// ─── 3. AdminCommissionView ─────────────────────────────────────────────────

export function AdminCommissionView() {
  const [globalRate, setGlobalRate] = useState<number>(0);
  const [newGlobalRate, setNewGlobalRate] = useState('');
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [userRate, setUserRate] = useState('');

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [commRes, usersRes] = await Promise.all([
        fetch('/api/admin/commission'),
        fetch('/api/admin/users?page=1&limit=100'),
      ]);
      const commData = await commRes.json();
      const usersData = await usersRes.json();
      setGlobalRate(commData.rate ?? commData.globalRate ?? 0);
      setUsers(usersData.users || usersData.data || []);
    } catch {
      toast.error('خطا در دریافت اطلاعات کمیسیون');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const saveGlobalRate = async () => {
    const rate = Number(newGlobalRate);
    if (isNaN(rate) || rate < 0 || rate > 100) {
      toast.error('نرخ باید بین ۰ تا ۱۰۰ باشد');
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('/api/admin/commission', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rate, isGlobal: true }),
      });
      if (res.ok) {
        toast.success('نرخ کمیسیون جهانی با موفقیت بروزرسانی شد');
        setNewGlobalRate('');
        fetchData();
      } else {
        const data = await res.json();
        toast.error(data.error || 'خطا در بروزرسانی');
      }
    } catch {
      toast.error('خطا در ارتباط با سرور');
    } finally {
      setSaving(false);
    }
  };

  const saveUserRate = async () => {
    if (!selectedUserId) {
      toast.error('لطفاً کاربری را انتخاب کنید');
      return;
    }
    const rate = Number(userRate);
    if (isNaN(rate) || rate < 0 || rate > 100) {
      toast.error('نرخ باید بین ۰ تا ۱۰۰ باشد');
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('/api/admin/commission', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rate, isGlobal: false, userId: selectedUserId }),
      });
      if (res.ok) {
        toast.success('نرخ کمیسیون کاربر با موفقیت بروزرسانی شد');
        setSelectedUserId('');
        setUserRate('');
        fetchData();
      } else {
        const data = await res.json();
        toast.error(data.error || 'خطا در بروزرسانی');
      }
    } catch {
      toast.error('خطا در ارتباط با سرور');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <FadeIn><TableSkeleton rows={5} /></FadeIn>;

  return (
    <FadeIn>
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Percent className="h-6 w-6 text-teal-600" />
          <h2 className="text-xl font-bold text-right">مدیریت کمیسیون</h2>
        </div>

        {/* Global Rate Card */}
        <Card className="border-teal-100">
          <CardHeader>
            <CardTitle className="text-right flex items-center gap-2">
              <Globe className="h-5 w-5 text-teal-600" />
              نرخ کمیسیون جهانی
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4 mb-4">
              <span className="text-2xl font-bold text-teal-700">{toPersianNum(globalRate)}٪</span>
              <Badge className="bg-teal-100 text-teal-700" variant="secondary">فعال</Badge>
            </div>
            <div className="flex items-center gap-3">
              <Input
                type="number"
                placeholder="نرخ جدید (درصد)"
                value={newGlobalRate}
                onChange={(e) => setNewGlobalRate(e.target.value)}
                className="max-w-[200px]"
              />
              <Button
                className="bg-teal-600 hover:bg-teal-700"
                onClick={saveGlobalRate}
                disabled={saving || !newGlobalRate}
              >
                {saving ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                بروزرسانی نرخ جهانی
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* User Rates Table */}
        <Card className="border-teal-100">
          <CardHeader>
            <CardTitle className="text-right">نرخ کمیسیون کاربران</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap items-end gap-3 mb-6 p-4 bg-teal-50/50 rounded-lg">
              <div className="flex-1 min-w-[200px]">
                <Label className="text-right block mb-1">انتخاب کاربر</Label>
                <select
                  className="w-full h-9 rounded-md border bg-white px-3 text-sm text-right"
                  value={selectedUserId}
                  onChange={(e) => setSelectedUserId(e.target.value)}
                >
                  <option value="">انتخاب کنید...</option>
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>{u.name} — {u.phone}</option>
                  ))}
                </select>
              </div>
              <div className="w-[150px]">
                <Label className="text-right block mb-1">نرخ (درصد)</Label>
                <Input
                  type="number"
                  placeholder="درصد"
                  value={userRate}
                  onChange={(e) => setUserRate(e.target.value)}
                />
              </div>
              <Button
                className="bg-teal-600 hover:bg-teal-700"
                onClick={saveUserRate}
                disabled={saving || !selectedUserId || !userRate}
              >
                <Save className="h-4 w-4 ml-1" />
                ثبت نرخ
              </Button>
            </div>

            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-right">نام کاربر</TableHead>
                  <TableHead className="text-right">شماره تلفن</TableHead>
                  <TableHead className="text-right">نرخ شخصی</TableHead>
                  <TableHead className="text-right">وضعیت</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                      کاربری یافت نشد
                    </TableCell>
                  </TableRow>
                ) : (
                  users.map((u) => (
                    <TableRow key={u.id}>
                      <TableCell className="text-right font-medium">{u.name}</TableCell>
                      <TableCell className="text-right" dir="ltr">{u.phone}</TableCell>
                      <TableCell className="text-right">
                        <span className={`font-bold ${u.commissionRate != null && u.commissionRate !== globalRate ? 'text-teal-700' : 'text-muted-foreground'}`}>
                          {toPersianNum(u.commissionRate ?? globalRate)}٪
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        {u.commissionRate != null && u.commissionRate !== globalRate ? (
                          <Badge className="bg-blue-100 text-blue-700" variant="secondary">شخصی</Badge>
                        ) : (
                          <Badge variant="outline">جهانی</Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </FadeIn>
  );
}

// ─── 4. AdminMessagesView ───────────────────────────────────────────────────

export function AdminMessagesView() {
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [target, setTarget] = useState<'all' | 'specific'>('all');
  const [targetIds, setTargetIds] = useState('');
  const [users, setUsers] = useState<any[]>([]);

  const fetchMessages = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/messages');
      const data = await res.json();
      setMessages(data.messages || data.data || data || []);
    } catch {
      toast.error('خطا در دریافت پیام‌ها');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchUsers = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/users?page=1&limit=100');
      const data = await res.json();
      setUsers(data.users || data.data || []);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    fetchMessages();
    fetchUsers();
  }, [fetchMessages, fetchUsers]);

  const handleSend = async () => {
    if (!content.trim()) {
      toast.error('لطفاً محتوای پیام را وارد کنید');
      return;
    }
    setSending(true);
    try {
      const body: any = { content: content.trim() };
      if (title.trim()) body.title = title.trim();
      if (target === 'all') {
        body.target = 'all';
      } else {
        const ids = targetIds.split(',').map((s) => s.trim()).filter(Boolean);
        if (ids.length === 0) {
          toast.error('لطفاً شناسه کاربران را وارد کنید');
          setSending(false);
          return;
        }
        body.target = ids;
      }

      const res = await fetch('/api/admin/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (res.ok) {
        const count = data.recipientCount ?? data.count ?? 'همه';
        toast.success(`پیام با موفقیت ارسال شد. تعداد گیرندگان: ${typeof count === 'number' ? toPersianNum(count) : count}`);
        setTitle('');
        setContent('');
        setTargetIds('');
        fetchMessages();
      } else {
        toast.error(data.error || 'خطا در ارسال پیام');
      }
    } catch {
      toast.error('خطا در ارتباط با سرور');
    } finally {
      setSending(false);
    }
  };

  return (
    <FadeIn>
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <MessageSquare className="h-6 w-6 text-teal-600" />
          <h2 className="text-xl font-bold text-right">مدیریت پیام‌ها</h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Send Message Form */}
          <Card className="border-teal-100">
            <CardHeader>
              <CardTitle className="text-right flex items-center gap-2">
                <Send className="h-5 w-5 text-teal-600" />
                ارسال پیام جدید
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-right block mb-1">عنوان (اختیاری)</Label>
                <Input
                  placeholder="عنوان پیام..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
              <div>
                <Label className="text-right block mb-1">محتوا *</Label>
                <Textarea
                  placeholder="متن پیام خود را بنویسید..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  rows={5}
                  className="resize-none"
                />
              </div>
              <div>
                <Label className="text-right block mb-2">گیرندگان</Label>
                <div className="flex gap-3">
                  <Button
                    variant={target === 'all' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setTarget('all')}
                    className={target === 'all' ? 'bg-teal-600 hover:bg-teal-700' : ''}
                  >
                    همه کاربران
                  </Button>
                  <Button
                    variant={target === 'specific' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setTarget('specific')}
                    className={target === 'specific' ? 'bg-teal-600 hover:bg-teal-700' : ''}
                  >
                    کاربران خاص
                  </Button>
                </div>
              </div>
              {target === 'specific' && (
                <div>
                  <Label className="text-right block mb-1">شناسه کاربران (با کاما جدا کنید)</Label>
                  <Textarea
                    placeholder="مثلاً: id1, id2, id3"
                    value={targetIds}
                    onChange={(e) => setTargetIds(e.target.value)}
                    rows={2}
                    className="resize-none"
                  />
                </div>
              )}
              <Button
                className="bg-teal-600 hover:bg-teal-700 w-full"
                onClick={handleSend}
                disabled={sending || !content.trim()}
              >
                {sending ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                ارسال پیام
              </Button>
            </CardContent>
          </Card>

          {/* Messages List */}
          <Card className="border-teal-100">
            <CardHeader>
              <CardTitle className="text-right">پیام‌های ارسال شده</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <TableSkeleton rows={4} />
              ) : messages.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">پیامی ارسال نشده است</p>
              ) : (
                <div className="space-y-3 max-h-[500px] overflow-y-auto">
                  {messages.map((msg: any, i: number) => (
                    <div key={msg.id || i} className="p-3 border rounded-lg hover:bg-teal-50/50 transition-colors">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium">{msg.title || 'بدون عنوان'}</span>
                        <span className="text-xs text-muted-foreground">{formatDate(msg.createdAt)}</span>
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2 text-right">{msg.content}</p>
                      <div className="mt-2 flex items-center gap-2">
                        <Badge className="bg-teal-100 text-teal-700" variant="secondary">
                          {msg.target === 'all' || msg.isGlobal ? 'همه کاربران' : `${toPersianNum(msg.recipientCount ?? 0)} گیرنده`}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </FadeIn>
  );
}

// ─── 5. AdminTicketsView ────────────────────────────────────────────────────

export function AdminTicketsView() {
  const { setView, setSelectedTicketId } = useAppStore();
  const [tickets, setTickets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchTickets = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page) });
      if (statusFilter !== 'all') params.set('status', statusFilter);
      const res = await fetch(`/api/admin/tickets?${params}`);
      const data = await res.json();
      setTickets(data.tickets || data.data || []);
      setTotalPages(data.totalPages || Math.ceil((data.total || 0) / 20) || 1);
    } catch {
      toast.error('خطا در دریافت تیکت‌ها');
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  const openTicket = (ticketId: string) => {
    setSelectedTicketId(ticketId);
    setView('admin-ticket-detail' as View);
  };

  const changeStatus = async (ticketId: string, status: string) => {
    try {
      const res = await fetch('/api/admin/tickets', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticketId, status }),
      });
      if (res.ok) {
        toast.success('وضعیت تیکت بروزرسانی شد');
        fetchTickets();
      } else {
        const data = await res.json();
        toast.error(data.error || 'خطا در بروزرسانی وضعیت');
      }
    } catch {
      toast.error('خطا در ارتباط با سرور');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'OPEN':
        return <Badge className="bg-blue-100 text-blue-700" variant="secondary">باز</Badge>;
      case 'IN_PROGRESS':
        return <Badge className="bg-yellow-100 text-yellow-700" variant="secondary">در حال بررسی</Badge>;
      case 'CLOSED':
        return <Badge className="bg-gray-100 text-gray-600" variant="secondary">بسته شده</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'HIGH':
        return <Badge className="bg-red-100 text-red-700" variant="secondary">بالا</Badge>;
      case 'MEDIUM':
        return <Badge className="bg-yellow-100 text-yellow-700" variant="secondary">متوسط</Badge>;
      case 'LOW':
        return <Badge className="bg-green-100 text-green-700" variant="secondary">پایین</Badge>;
      default:
        return <Badge variant="outline">{priority || 'عادی'}</Badge>;
    }
  };

  return (
    <FadeIn>
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Ticket className="h-6 w-6 text-teal-600" />
          <h2 className="text-xl font-bold text-right">مدیریت تیکت‌ها</h2>
        </div>

        <Card className="border-teal-100">
          <CardContent className="pt-6">
            <div className="flex flex-wrap gap-2 mb-4">
              {[
                { label: 'همه', value: 'all' },
                { label: 'باز', value: 'OPEN' },
                { label: 'در حال بررسی', value: 'IN_PROGRESS' },
                { label: 'بسته شده', value: 'CLOSED' },
              ].map((s) => (
                <Button
                  key={s.value}
                  variant={statusFilter === s.value ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => { setStatusFilter(s.value); setPage(1); }}
                  className={statusFilter === s.value ? 'bg-teal-600 hover:bg-teal-700' : ''}
                >
                  {s.label}
                </Button>
              ))}
            </div>

            {loading ? (
              <TableSkeleton rows={5} />
            ) : (
              <>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-right">موضوع</TableHead>
                      <TableHead className="text-right">کاربر</TableHead>
                      <TableHead className="text-right">اولویت</TableHead>
                      <TableHead className="text-right">وضعیت</TableHead>
                      <TableHead className="text-right">تعداد پیام</TableHead>
                      <TableHead className="text-right">تاریخ</TableHead>
                      <TableHead className="text-right">عملیات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {tickets.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                          تیکتی یافت نشد
                        </TableCell>
                      </TableRow>
                    ) : (
                      tickets.map((ticket) => (
                        <TableRow
                          key={ticket.id}
                          className="cursor-pointer"
                          onClick={() => openTicket(ticket.id)}
                        >
                          <TableCell className="text-right font-medium">{ticket.subject}</TableCell>
                          <TableCell className="text-right">{ticket.userName || ticket.user?.name || '-'}</TableCell>
                          <TableCell className="text-right">{getPriorityBadge(ticket.priority)}</TableCell>
                          <TableCell className="text-right">{getStatusBadge(ticket.status)}</TableCell>
                          <TableCell className="text-right">{toPersianNum(ticket.messageCount ?? 0)}</TableCell>
                          <TableCell className="text-right">{formatDate(ticket.createdAt)}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                              {ticket.status !== 'IN_PROGRESS' && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => changeStatus(ticket.id, 'IN_PROGRESS')}
                                  title="شروع بررسی"
                                >
                                  <Clock className="h-3 w-3" />
                                </Button>
                              )}
                              {ticket.status !== 'CLOSED' && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => changeStatus(ticket.id, 'CLOSED')}
                                  title="بستن تیکت"
                                >
                                  <CheckCircle2 className="h-3 w-3" />
                                </Button>
                              )}
                              <Button variant="ghost" size="sm" onClick={() => openTicket(ticket.id)}>
                                <Eye className="h-3 w-3" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>

                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-4">
                    <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <span className="text-sm text-muted-foreground">
                      صفحه {toPersianNum(page)} از {toPersianNum(totalPages)}
                    </span>
                    <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                      <ChevronRight className="h-4 w-4" />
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

// ─── 6. AdminTicketDetailView ───────────────────────────────────────────────

export function AdminTicketDetailView() {
  const { selectedTicketId, setView } = useAppStore();
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);

  const fetchMessages = useCallback(async () => {
    if (!selectedTicketId) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/user/ticket-messages?ticketId=${selectedTicketId}`);
      const data = await res.json();
      setMessages(data.messages || data.data || []);
    } catch {
      toast.error('خطا در دریافت پیام‌های تیکت');
    } finally {
      setLoading(false);
    }
  }, [selectedTicketId]);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  const handleReply = async () => {
    if (!reply.trim() || !selectedTicketId) return;
    setSending(true);
    try {
      const res = await fetch('/api/admin/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticketId: selectedTicketId, message: reply.trim() }),
      });
      if (res.ok) {
        toast.success('پاسخ ارسال شد');
        setReply('');
        fetchMessages();
      } else {
        const data = await res.json();
        toast.error(data.error || 'خطا در ارسال پاسخ');
      }
    } catch {
      toast.error('خطا در ارتباط با سرور');
    } finally {
      setSending(false);
    }
  };

  if (!selectedTicketId) {
    return (
      <FadeIn>
        <div className="text-center py-12 text-muted-foreground">
          تیکتی انتخاب نشده است
          <br />
          <Button variant="link" onClick={() => setView('admin-tickets' as View)} className="mt-2">
            بازگشت به لیست تیکت‌ها
          </Button>
        </div>
      </FadeIn>
    );
  }

  return (
    <FadeIn>
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => setView('admin-tickets' as View)}>
            <ArrowRight className="h-5 w-5" />
          </Button>
          <Ticket className="h-6 w-6 text-teal-600" />
          <h2 className="text-xl font-bold text-right">جزئیات تیکت</h2>
        </div>

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-20 w-full rounded-md" />
            ))}
          </div>
        ) : (
          <>
            {/* Chat Messages */}
            <Card className="border-teal-100">
              <CardContent className="pt-6">
                <div className="space-y-4 max-h-[500px] overflow-y-auto">
                  {messages.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">پیامی وجود ندارد</p>
                  ) : (
                    messages.map((msg: any, i: number) => {
                      const isAdmin = msg.isAdmin || msg.senderRole === 'ADMIN';
                      return (
                        <div
                          key={msg.id || i}
                          className={`flex ${isAdmin ? 'justify-start' : 'justify-end'}`}
                        >
                          <div
                            className={`max-w-[75%] rounded-2xl px-4 py-3 ${
                              isAdmin
                                ? 'bg-teal-600 text-white rounded-br-sm'
                                : 'bg-gray-100 text-gray-800 rounded-bl-sm'
                            }`}
                          >
                            <div className={`text-xs mb-1 ${isAdmin ? 'text-teal-100' : 'text-gray-500'}`}>
                              {isAdmin ? 'مدیر' : (msg.senderName || 'کاربر')}
                              {' — '}
                              {formatDate(msg.createdAt)}
                            </div>
                            <p className="text-sm whitespace-pre-wrap text-right leading-relaxed">{msg.content}</p>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Reply Input */}
                <div className="flex gap-2 mt-4 pt-4 border-t">
                  <Textarea
                    placeholder="پاسخ خود را بنویسید..."
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                    rows={2}
                    className="flex-1 resize-none"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && e.ctrlKey) handleReply();
                    }}
                  />
                  <Button
                    className="bg-teal-600 hover:bg-teal-700 self-end"
                    onClick={handleReply}
                    disabled={sending || !reply.trim()}
                  >
                    {sending ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                    ارسال
                  </Button>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </FadeIn>
  );
}

// ─── 7. AdminReviewsView ────────────────────────────────────────────────────

export function AdminReviewsView() {
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');

  const fetchReviews = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.set('status', statusFilter);
      const res = await fetch(`/api/admin/reviews?${params}`);
      const data = await res.json();
      setReviews(data.reviews || data.data || []);
    } catch {
      toast.error('خطا در دریافت نظرات');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const updateStatus = async (reviewId: string, status: 'APPROVED' | 'REJECTED') => {
    try {
      const res = await fetch('/api/admin/reviews', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reviewId, status }),
      });
      if (res.ok) {
        toast.success(status === 'APPROVED' ? 'نظر تأیید شد' : 'نظر رد شد');
        fetchReviews();
      } else {
        const data = await res.json();
        toast.error(data.error || 'خطا در بروزرسانی وضعیت');
      }
    } catch {
      toast.error('خطا در ارتباط با سرور');
    }
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-0.5">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            className={`h-4 w-4 ${i < rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'}`}
          />
        ))}
      </div>
    );
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'APPROVED':
        return <Badge className="bg-emerald-100 text-emerald-700" variant="secondary">تأیید شده</Badge>;
      case 'REJECTED':
        return <Badge className="bg-red-100 text-red-700" variant="secondary">رد شده</Badge>;
      case 'PENDING':
      default:
        return <Badge className="bg-yellow-100 text-yellow-700" variant="secondary">در انتظار بررسی</Badge>;
    }
  };

  return (
    <FadeIn>
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Star className="h-6 w-6 text-teal-600" />
          <h2 className="text-xl font-bold text-right">مدیریت نظرات</h2>
        </div>

        <Card className="border-teal-100">
          <CardContent className="pt-6">
            <div className="flex flex-wrap gap-2 mb-6">
              {[
                { label: 'همه', value: 'all' },
                { label: 'در انتظار', value: 'PENDING' },
                { label: 'تأیید شده', value: 'APPROVED' },
                { label: 'رد شده', value: 'REJECTED' },
              ].map((s) => (
                <Button
                  key={s.value}
                  variant={statusFilter === s.value ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setStatusFilter(s.value)}
                  className={statusFilter === s.value ? 'bg-teal-600 hover:bg-teal-700' : ''}
                >
                  {s.label}
                </Button>
              ))}
            </div>

            {loading ? (
              <TableSkeleton rows={4} />
            ) : reviews.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">نظری یافت نشد</p>
            ) : (
              <div className="space-y-4">
                {reviews.map((review: any) => (
                  <div key={review.id} className="border rounded-lg p-4 hover:bg-teal-50/30 transition-colors">
                    <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
                      <div className="flex items-center gap-3">
                        <span className="font-medium">{review.userName || review.user?.name || '-'}</span>
                        {renderStars(review.rating ?? 0)}
                      </div>
                      <div className="flex items-center gap-2">
                        {getStatusBadge(review.status)}
                        <span className="text-xs text-muted-foreground">{formatDate(review.createdAt)}</span>
                      </div>
                    </div>
                    {review.title && (
                      <h4 className="font-medium text-right mb-1">{review.title}</h4>
                    )}
                    <p className="text-sm text-muted-foreground text-right leading-relaxed mb-3">{review.content}</p>
                    {review.status === 'PENDING' && (
                      <div className="flex gap-2 justify-end">
                        <Button
                          size="sm"
                          className="bg-emerald-600 hover:bg-emerald-700"
                          onClick={() => updateStatus(review.id, 'APPROVED')}
                        >
                          <Check className="h-4 w-4 ml-1" />
                          تأیید
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => updateStatus(review.id, 'REJECTED')}
                        >
                          <X className="h-4 w-4 ml-1" />
                          رد
                        </Button>
                      </div>
                    )}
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

// ─── 8. AdminLogsView ───────────────────────────────────────────────────────

export function AdminLogsView() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/login-logs?page=${page}&limit=30`);
      const data = await res.json();
      setLogs(data.logs || data.data || []);
      setTotalPages(data.totalPages || Math.ceil((data.total || 0) / 30) || 1);
    } catch {
      toast.error('خطا در دریافت لاگ‌ها');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const truncateUA = (ua: string) => {
    if (!ua) return '-';
    return ua.length > 50 ? ua.substring(0, 50) + '...' : ua;
  };

  return (
    <FadeIn>
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <FileText className="h-6 w-6 text-teal-600" />
          <h2 className="text-xl font-bold text-right">لاگ ورود کاربران</h2>
        </div>

        <Card className="border-teal-100">
          <CardContent className="pt-6">
            {loading ? (
              <TableSkeleton rows={8} />
            ) : (
              <>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-right">نام کاربر</TableHead>
                      <TableHead className="text-right">شماره تلفن</TableHead>
                      <TableHead className="text-right">آی‌پی</TableHead>
                      <TableHead className="text-right">مرورگر / سیستم عامل</TableHead>
                      <TableHead className="text-right">تاریخ</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {logs.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                          لاگی یافت نشد
                        </TableCell>
                      </TableRow>
                    ) : (
                      logs.map((log: any, i: number) => (
                        <TableRow key={log.id || i}>
                          <TableCell className="text-right font-medium">{log.userName || log.user?.name || '-'}</TableCell>
                          <TableCell className="text-right" dir="ltr">{log.phone || '-'}</TableCell>
                          <TableCell className="text-right font-mono text-sm" dir="ltr">{log.ip || '-'}</TableCell>
                          <TableCell className="text-right text-xs text-muted-foreground max-w-[250px] truncate" dir="ltr" title={log.userAgent}>
                            {truncateUA(log.userAgent)}
                          </TableCell>
                          <TableCell className="text-right">{formatDate(log.createdAt)}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>

                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-4">
                    <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <span className="text-sm text-muted-foreground">
                      صفحه {toPersianNum(page)} از {toPersianNum(totalPages)}
                    </span>
                    <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                      <ChevronRight className="h-4 w-4" />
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

// ─── 9. AdminSettingsView ───────────────────────────────────────────────────

export function AdminSettingsView() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [newKey, setNewKey] = useState('');
  const [newValue, setNewValue] = useState('');
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');

  const [showAddForm, setShowAddForm] = useState(false);

  const keyLabels: Record<string, string> = {
    siteName: 'نام سایت',
    globalCommissionRate: 'نرخ کمیسیون جهانی',
    minWithdrawAmount: 'حداقل مبلغ برداشت',
    siteDescription: 'توضیحات سایت',
  };

  const fetchSettings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/settings');
      const data = await res.json();
      const map: Record<string, string> = {};
      const items = data.settings || data.data || data || [];
      if (Array.isArray(items)) {
        items.forEach((item: any) => {
          map[item.key] = item.value;
        });
      } else if (typeof items === 'object') {
        Object.entries(items).forEach(([k, v]) => {
          map[k] = String(v);
        });
      }
      setSettings(map);
    } catch {
      toast.error('خطا در دریافت تنظیمات');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const saveSetting = async (key: string, value: string) => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key, value }),
      });
      if (res.ok) {
        toast.success('تنظیمات با موفقیت ذخیره شد');
        setEditingKey(null);
        fetchSettings();
      } else {
        const data = await res.json();
        toast.error(data.error || 'خطا در ذخیره تنظیمات');
      }
    } catch {
      toast.error('خطا در ارتباط با سرور');
    } finally {
      setSaving(false);
    }
  };

  const addSetting = async () => {
    if (!newKey.trim()) {
      toast.error('لطفاً کلید تنظیمات را وارد کنید');
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: newKey.trim(), value: newValue.trim() }),
      });
      if (res.ok) {
        toast.success('تنظیمات جدید اضافه شد');
        setNewKey('');
        setNewValue('');
        setShowAddForm(false);
        fetchSettings();
      } else {
        const data = await res.json();
        toast.error(data.error || 'خطا در اضافه کردن تنظیمات');
      }
    } catch {
      toast.error('خطا در ارتباط با سرور');
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (key: string) => {
    setEditingKey(key);
    setEditValue(settings[key] || '');
  };

  if (loading) return <FadeIn><TableSkeleton rows={4} /></FadeIn>;

  return (
    <FadeIn>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Settings className="h-6 w-6 text-teal-600" />
            <h2 className="text-xl font-bold text-right">تنظیمات سیستم</h2>
          </div>
          <Button
            className="bg-teal-600 hover:bg-teal-700"
            onClick={() => setShowAddForm(!showAddForm)}
          >
            <Plus className="h-4 w-4 ml-1" />
            افزودن تنظیم
          </Button>
        </div>

        {/* Add New Setting Form */}
        {showAddForm && (
          <Card className="border-teal-200 bg-teal-50/30">
            <CardContent className="pt-6">
              <div className="flex flex-wrap items-end gap-4">
                <div className="flex-1 min-w-[200px]">
                  <Label className="text-right block mb-1">کلید (انگلیسی)</Label>
                  <Input
                    placeholder="مثلاً: siteName"
                    value={newKey}
                    onChange={(e) => setNewKey(e.target.value)}
                    dir="ltr"
                  />
                </div>
                <div className="flex-1 min-w-[200px]">
                  <Label className="text-right block mb-1">مقدار</Label>
                  <Input
                    placeholder="مقدار تنظیمات..."
                    value={newValue}
                    onChange={(e) => setNewValue(e.target.value)}
                  />
                </div>
                <div className="flex gap-2">
                  <Button
                    className="bg-teal-600 hover:bg-teal-700"
                    onClick={addSetting}
                    disabled={saving}
                  >
                    {saving ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                    ذخیره
                  </Button>
                  <Button variant="outline" onClick={() => setShowAddForm(false)}>انصراف</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Settings List */}
        <Card className="border-teal-100">
          <CardContent className="pt-6">
            <div className="space-y-3">
              {Object.keys(settings).length === 0 ? (
                <p className="text-center text-muted-foreground py-8">تنظیماتی یافت نشد</p>
              ) : (
                Object.entries(settings).map(([key, value]) => (
                  <div
                    key={key}
                    className="flex flex-wrap items-center justify-between gap-3 p-3 border rounded-lg hover:bg-teal-50/30 transition-colors"
                  >
                    <div className="flex-1 min-w-[200px]">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-right">{keyLabels[key] || key}</span>
                        {keyLabels[key] && (
                          <span className="text-xs text-muted-foreground font-mono" dir="ltr">({key})</span>
                        )}
                      </div>
                      {editingKey === key ? (
                        <div className="flex items-center gap-2 mt-1">
                          <Input
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            className="max-w-[300px]"
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') saveSetting(key, editValue);
                              if (e.key === 'Escape') setEditingKey(null);
                            }}
                            autoFocus
                          />
                          <Button size="sm" className="bg-teal-600 hover:bg-teal-700" onClick={() => saveSetting(key, editValue)} disabled={saving}>
                            <Check className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => setEditingKey(null)}>
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ) : (
                        <p className="text-sm text-muted-foreground text-right">
                          {key === 'globalCommissionRate' || key === 'minWithdrawAmount'
                            ? formatPrice(Number(value) || 0)
                            : value || '-'}
                        </p>
                      )}
                    </div>
                    {editingKey !== key && (
                      <Button variant="ghost" size="icon" onClick={() => startEdit(key)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </FadeIn>
  );
}
