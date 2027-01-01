'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Check,
  ExternalLink,
  IndianRupee,
  LayoutGrid,
  Plus,
  Receipt,
  RotateCcw,
  Search,
  ShieldAlert,
  Sparkles,
  Tag,
  Trash2,
  Users,
} from 'lucide-react';
import { Header } from '../../components/Header';
import { GIFT_TEMPLATES } from '../../data/templates';
import type { TemplateStatus } from '../../data/types';
import type { AppPage } from '../../types/store';

type AdminTab = 'orders' | 'templates' | 'wishes' | 'users' | 'coupons';

interface TemplateDraft {
  priceINR: string;
  originalPriceINR: string;
  status: TemplateStatus;
  isFeatured: boolean;
  sortOrder: string;
}

interface SettingRow {
  slug: string;
  priceINR?: number | null;
  originalPriceINR?: number | null;
  status?: TemplateStatus | null;
  isFeatured?: boolean | null;
  sortOrder?: number | null;
}

interface AdminWish {
  id: string;
  slug: string;
  templateSlug: string;
  occasion: string;
  title: string;
  recipientName: string;
  senderName: string;
  createdAt: string | null;
  url: string;
}

interface CouponRow {
  id: string;
  code: string;
  discountType: 'percent' | 'flat';
  value: number;
  minOrderINR: number;
  maxUses: number | null;
  usedCount: number;
  expiresAt: string | null;
  active: boolean;
}

interface OrderRow {
  id: string;
  ownerEmail: string;
  templateSlug: string;
  couponCode: string | null;
  originalAmountINR: number;
  discountINR: number;
  amountINR: number;
  razorpayOrderId: string;
  razorpayPaymentId: string | null;
  status: 'paid' | 'pending' | 'failed';
  consumed: boolean;
  wishSlug: string | null;
  createdAt: string | null;
  paidAt: string | null;
}

interface OrderSummary {
  totalRevenueINR: number;
  totalDiscountINR: number;
  paidCount: number;
  todayRevenueINR: number;
  todayCount: number;
  pendingCount: number;
  failedCount: number;
}

interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  authProvider: string;
  emailVerified: boolean;
  wishCount: number;
  paidOrders: number;
  totalSpentINR: number;
  createdAt: string | null;
}

function buildDrafts(settings: SettingRow[]): Record<string, TemplateDraft> {
  const bySlug = new Map(settings.map((s) => [s.slug, s]));
  const result: Record<string, TemplateDraft> = {};

  for (const tpl of GIFT_TEMPLATES) {
    const ov = bySlug.get(tpl.slug);
    result[tpl.slug] = {
      priceINR: String(typeof ov?.priceINR === 'number' ? ov.priceINR : tpl.priceINR),
      originalPriceINR:
        typeof ov?.originalPriceINR === 'number'
          ? String(ov.originalPriceINR)
          : tpl.originalPriceINR
          ? String(tpl.originalPriceINR)
          : '',
      status: ov?.status || tpl.status,
      isFeatured:
        typeof ov?.isFeatured === 'boolean' ? ov.isFeatured : Boolean(tpl.isFeatured),
      sortOrder: typeof ov?.sortOrder === 'number' ? String(ov.sortOrder) : '',
    };
  }
  return result;
}

function formatINR(n: number) {
  return `₹${Number(n || 0).toLocaleString('en-IN')}`;
}

export default function AdminPage() {
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>('orders');
  const [state, setState] = useState<'loading' | 'ready' | 'forbidden'>('loading');
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const [stats, setStats] = useState({ totalUsers: 0, totalWishes: 0, activeCoupons: 0 });
  const [wishesByTemplate, setWishesByTemplate] = useState<Record<string, number>>({});
  const [drafts, setDrafts] = useState<Record<string, TemplateDraft>>(() => buildDrafts([]));
  const [savingSlug, setSavingSlug] = useState<string | null>(null);
  const [overriddenSlugs, setOverriddenSlugs] = useState<Set<string>>(new Set());

  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [orderSummary, setOrderSummary] = useState<OrderSummary>({
    totalRevenueINR: 0,
    totalDiscountINR: 0,
    paidCount: 0,
    todayRevenueINR: 0,
    todayCount: 0,
    pendingCount: 0,
    failedCount: 0,
  });
  const [orderStatusFilter, setOrderStatusFilter] = useState<'all' | 'paid' | 'pending' | 'failed'>('all');
  const [orderSearch, setOrderSearch] = useState('');
  const [ordersLoaded, setOrdersLoaded] = useState(false);

  const [wishes, setWishes] = useState<AdminWish[]>([]);
  const [wishesLoaded, setWishesLoaded] = useState(false);
  const [wishSearch, setWishSearch] = useState('');
  const [confirmWishId, setConfirmWishId] = useState<string | null>(null);

  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [usersLoaded, setUsersLoaded] = useState(false);
  const [userSearch, setUserSearch] = useState('');

  const [coupons, setCoupons] = useState<CouponRow[]>([]);
  const [couponsLoaded, setCouponsLoaded] = useState(false);
  const [newCoupon, setNewCoupon] = useState({
    code: '',
    discountType: 'percent' as 'percent' | 'flat',
    value: '20',
    minOrderINR: '0',
    maxUses: '',
    expiresAt: '',
  });
  const [creatingCoupon, setCreatingCoupon] = useState(false);
  const [confirmCouponId, setConfirmCouponId] = useState<string | null>(null);

  const handleNavigate = (page: AppPage, sectionId?: string) => {
    if (page === 'home') router.push(sectionId ? `/#${sectionId}` : '/');
    else if (page === 'templates') router.push('/templates');
    else if (page === 'login') router.push('/login');
    else router.push('/create');
  };

  const flash = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 2200);
  };

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch('/api/admin/overview', { credentials: 'include' }),
      fetch('/api/admin/orders', { credentials: 'include' }),
    ])
      .then(async ([ovRes, ordRes]) => {
        if (ovRes.status === 401 || ordRes.status === 401) {
          router.replace('/login?next=/admin');
          return null;
        }
        if (ovRes.status === 403 || ordRes.status === 403) {
          if (active) setState('forbidden');
          return null;
        }
        const ovData = await ovRes.json().catch(() => ({}));
        if (!ovRes.ok) throw new Error(ovData?.error || 'Could not load admin panel.');
        const ordData = ordRes.ok ? await ordRes.json().catch(() => ({})) : null;
        return { ovData, ordData };
      })
      .then((res) => {
        if (!active || !res) return;
        const rows: SettingRow[] = Array.isArray(res.ovData.settings) ? res.ovData.settings : [];
        setStats(res.ovData.stats || { totalUsers: 0, totalWishes: 0, activeCoupons: 0 });
        setWishesByTemplate(res.ovData.wishesByTemplate || {});
        setDrafts(buildDrafts(rows));
        setOverriddenSlugs(new Set(rows.map((r) => r.slug)));
        if (res.ordData?.ok) {
          setOrders(Array.isArray(res.ordData.orders) ? res.ordData.orders : []);
          if (res.ordData.summary) setOrderSummary(res.ordData.summary);
          setOrdersLoaded(true);
        }
        setState('ready');
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Something went wrong.');
          setState('ready');
        }
      });

    return () => {
      active = false;
    };
  }, [router]);

  useEffect(() => {
    if (state !== 'ready') return;
    if (tab === 'wishes' && !wishesLoaded) {
      fetch('/api/admin/wishes?limit=100', { credentials: 'include' })
        .then((res) => res.json())
        .then((data) => {
          if (data?.ok) setWishes(Array.isArray(data.wishes) ? data.wishes : []);
          setWishesLoaded(true);
        })
        .catch(() => setError('Could not load wishes.'));
    }
    if (tab === 'users' && !usersLoaded) {
      fetch('/api/admin/users', { credentials: 'include' })
        .then((res) => res.json())
        .then((data) => {
          if (data?.ok) setUsers(Array.isArray(data.users) ? data.users : []);
          setUsersLoaded(true);
        })
        .catch(() => setError('Could not load users.'));
    }
    if (tab === 'coupons' && !couponsLoaded) {
      fetch('/api/admin/coupons', { credentials: 'include' })
        .then((res) => res.json())
        .then((data) => {
          if (data?.ok) setCoupons(Array.isArray(data.coupons) ? data.coupons : []);
          setCouponsLoaded(true);
        })
        .catch(() => setError('Could not load coupons.'));
    }
  }, [state, tab, wishesLoaded, usersLoaded, couponsLoaded]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (orderStatusFilter !== 'all' && o.status !== orderStatusFilter) return false;
      if (!q) return true;
      return [
        o.ownerEmail,
        o.templateSlug,
        o.couponCode || '',
        o.razorpayOrderId,
        o.razorpayPaymentId || '',
        o.wishSlug || '',
      ].some((val) => val.toLowerCase().includes(q));
    });
  }, [orders, orderStatusFilter, orderSearch]);

  const filteredWishes = useMemo(() => {
    const q = wishSearch.trim().toLowerCase();
    if (!q) return wishes;
    return wishes.filter((w) =>
      [w.title, w.slug, w.templateSlug, w.recipientName, w.senderName].some((val) =>
        (val || '').toLowerCase().includes(q)
      )
    );
  }, [wishes, wishSearch]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) =>
      [u.name, u.email, u.authProvider].some((val) => (val || '').toLowerCase().includes(q))
    );
  }, [users, userSearch]);

  const updateDraft = (slug: string, patch: Partial<TemplateDraft>) => {
    setDrafts((prev) => ({
      ...prev,
      [slug]: { ...prev[slug], ...patch },
    }));
  };

  const saveTemplate = async (slug: string) => {
    const draft = drafts[slug];
    if (!draft) return;
    setSavingSlug(slug);
    setError('');
    try {
      const res = await fetch(`/api/admin/templates/${encodeURIComponent(slug)}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          priceINR: Number(draft.priceINR),
          originalPriceINR:
            draft.originalPriceINR.trim() === '' ? null : Number(draft.originalPriceINR),
          status: draft.status,
          isFeatured: draft.isFeatured,
          sortOrder: draft.sortOrder.trim() === '' ? null : Number(draft.sortOrder),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || 'Could not save template.');
      setOverriddenSlugs((prev) => new Set(prev).add(slug));
      flash(`Saved ${slug}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSavingSlug(null);
    }
  };

  const resetTemplate = async (slug: string) => {
    setSavingSlug(slug);
    setError('');
    try {
      const res = await fetch(`/api/admin/templates/${encodeURIComponent(slug)}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Reset failed.');
      const tpl = GIFT_TEMPLATES.find((t) => t.slug === slug);
      if (tpl) {
        updateDraft(slug, {
          priceINR: String(tpl.priceINR),
          originalPriceINR: tpl.originalPriceINR ? String(tpl.originalPriceINR) : '',
          status: tpl.status,
          isFeatured: Boolean(tpl.isFeatured),
          sortOrder: '',
        });
      }
      setOverriddenSlugs((prev) => {
        const next = new Set(prev);
        next.delete(slug);
        return next;
      });
      flash(`Reset ${slug} to default`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Reset failed.');
    } finally {
      setSavingSlug(null);
    }
  };

  const deleteWish = async (id: string) => {
    setError('');
    try {
      const res = await fetch(`/api/admin/wishes/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Could not delete wish.');
      setWishes((prev) => prev.filter((w) => w.id !== id));
      setStats((s) => ({ ...s, totalWishes: Math.max(0, s.totalWishes - 1) }));
      setConfirmWishId(null);
      flash('Wish deleted');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const createCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingCoupon(true);
    setError('');
    try {
      const res = await fetch('/api/admin/coupons', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: newCoupon.code,
          discountType: newCoupon.discountType,
          value: Number(newCoupon.value),
          minOrderINR: Number(newCoupon.minOrderINR) || 0,
          maxUses: newCoupon.maxUses.trim() === '' ? null : Number(newCoupon.maxUses),
          expiresAt: newCoupon.expiresAt || null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || 'Could not create coupon.');
      setCoupons((prev) => [data.coupon, ...prev]);
      setStats((s) => ({ ...s, activeCoupons: s.activeCoupons + 1 }));
      setNewCoupon({
        code: '',
        discountType: 'percent',
        value: '20',
        minOrderINR: '0',
        maxUses: '',
        expiresAt: '',
      });
      flash('Coupon created');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Coupon create failed.');
    } finally {
      setCreatingCoupon(false);
    }
  };

  const toggleCoupon = async (coupon: CouponRow) => {
    setError('');
    try {
      const res = await fetch(`/api/admin/coupons/${coupon.id}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: !coupon.active }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || 'Update failed.');
      setCoupons((prev) =>
        prev.map((c) => (c.id === coupon.id ? { ...c, active: data.active } : c))
      );
      setStats((s) => ({
        ...s,
        activeCoupons: Math.max(0, s.activeCoupons + (data.active ? 1 : -1)),
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const deleteCoupon = async (coupon: CouponRow) => {
    setError('');
    try {
      const res = await fetch(`/api/admin/coupons/${coupon.id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Delete failed.');
      setCoupons((prev) => prev.filter((c) => c.id !== coupon.id));
      if (coupon.active) {
        setStats((s) => ({ ...s, activeCoupons: Math.max(0, s.activeCoupons - 1) }));
      }
      setConfirmCouponId(null);
      flash('Coupon deleted');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  if (state === 'loading') {
    return (
      <div className="min-h-screen bg-[var(--color-canvas)]">
        <Header currentPage="home" onNavigate={handleNavigate} />
        <div className="mx-auto max-w-6xl px-6 py-10 space-y-6">
          <div className="border-b border-[var(--color-line)] pb-6 space-y-2">
            <div className="ishq-shimmer h-3.5 w-28 rounded" />
            <div className="ishq-shimmer h-8 w-44 rounded-md" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="rounded-xl border border-[var(--color-line)] bg-[var(--color-paper)] p-5 space-y-3">
                <div className="ishq-shimmer h-3.5 w-24 rounded" />
                <div className="ishq-shimmer h-8 w-20 rounded" />
                <div className="ishq-shimmer h-3 w-32 rounded" />
              </div>
            ))}
          </div>
          <div className="ishq-shimmer h-10 w-full max-w-xl rounded-lg" />
          <div className="rounded-xl border border-[var(--color-line)] bg-[var(--color-paper)] p-5 space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="ishq-shimmer h-10 w-full rounded" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (state === 'forbidden') {
    return (
      <div className="min-h-screen bg-[var(--color-canvas)] text-[var(--color-ink)]">
        <Header currentPage="home" onNavigate={handleNavigate} />
        <main className="mx-auto max-w-md px-6 py-24 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-blush)] text-[var(--color-accent)]">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="font-display text-2xl font-medium">Admin access only</h1>
          <p className="mt-2 text-sm text-[var(--color-muted)]">
            This account does not have permission to open the admin panel.
          </p>
          <button
            type="button"
            onClick={() => router.push('/')}
            className="mt-6 rounded-md bg-[var(--color-ink)] px-5 py-2.5 text-sm font-medium text-white cursor-pointer"
          >
            Back to Home
          </button>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-canvas)] text-[var(--color-ink)]">
      <Header currentPage="home" onNavigate={handleNavigate} />

      <main className="mx-auto max-w-6xl px-6 py-10">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--color-line)] pb-6">
          <div>
            <p className="text-sm font-medium text-[var(--color-accent)]">Ishq Control Room</p>
            <h1 className="font-display mt-1 text-3xl font-medium tracking-tight">Admin Panel</h1>
          </div>
          {toast && (
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-ink)] px-4 py-1.5 text-xs font-medium text-white">
              <Check className="h-3.5 w-3.5" />
              {toast}
            </div>
          )}
        </div>

        {/* Overview Stats */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-[var(--color-line)] bg-[var(--color-paper)] p-5">
            <div className="flex items-center gap-2 text-xs text-[var(--color-muted)]">
              <IndianRupee className="h-4 w-4 text-emerald-600" />
              Total Revenue
            </div>
            <p className="mt-2 tabular-nums text-3xl font-semibold">
              {formatINR(orderSummary.totalRevenueINR)}
            </p>
            <p className="mt-1 text-xs text-[var(--color-muted)]">
              Today: {formatINR(orderSummary.todayRevenueINR)} ({orderSummary.todayCount} paid)
            </p>
          </div>
          <div className="rounded-xl border border-[var(--color-line)] bg-[var(--color-paper)] p-5">
            <div className="flex items-center gap-2 text-xs text-[var(--color-muted)]">
              <Receipt className="h-4 w-4 text-[var(--color-accent)]" />
              Paid Orders
            </div>
            <p className="mt-2 tabular-nums text-3xl font-semibold">{orderSummary.paidCount}</p>
            <p className="mt-1 text-xs text-[var(--color-muted)]">
              {orderSummary.pendingCount} pending · {orderSummary.failedCount} failed
            </p>
          </div>
          <div className="rounded-xl border border-[var(--color-line)] bg-[var(--color-paper)] p-5">
            <div className="flex items-center gap-2 text-xs text-[var(--color-muted)]">
              <Users className="h-4 w-4 text-[var(--color-accent)]" />
              Total Users
            </div>
            <p className="mt-2 tabular-nums text-3xl font-semibold">{stats.totalUsers}</p>
            <p className="mt-1 text-xs text-[var(--color-muted)]">
              {stats.totalWishes} wishes created
            </p>
          </div>
          <div className="rounded-xl border border-[var(--color-line)] bg-[var(--color-paper)] p-5">
            <div className="flex items-center gap-2 text-xs text-[var(--color-muted)]">
              <Tag className="h-4 w-4 text-[var(--color-accent)]" />
              Active Coupons
            </div>
            <p className="mt-2 tabular-nums text-3xl font-semibold">{stats.activeCoupons}</p>
            <p className="mt-1 text-xs text-[var(--color-muted)]">
              {formatINR(orderSummary.totalDiscountINR)} discounts given
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-8 flex flex-wrap gap-1 rounded-lg border border-[var(--color-line)] bg-[var(--color-paper)] p-1 w-fit">
          {[
            { id: 'orders' as AdminTab, label: 'Orders & Revenue', icon: Receipt },
            { id: 'templates' as AdminTab, label: 'Templates & Pricing', icon: LayoutGrid },
            { id: 'wishes' as AdminTab, label: 'Wishes', icon: Sparkles },
            { id: 'users' as AdminTab, label: 'Users', icon: Users },
            { id: 'coupons' as AdminTab, label: 'Coupons', icon: Tag },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs sm:text-sm font-medium transition cursor-pointer ${
                tab === id
                  ? 'bg-[var(--color-ink)] text-white'
                  : 'text-[var(--color-muted)] hover:text-[var(--color-ink)]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>

        {error && (
          <p className="mt-5 rounded-md bg-[var(--color-blush)] px-4 py-3 text-sm text-[var(--color-accent)]">
            {error}
          </p>
        )}

        {/* TAB 0: ORDERS & REVENUE */}
        {tab === 'orders' && (
          <div className="mt-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {(['all', 'paid', 'pending', 'failed'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setOrderStatusFilter(st)}
                    className={`rounded-full px-3 py-1.5 text-xs font-medium capitalize cursor-pointer ${
                      orderStatusFilter === st
                        ? 'bg-[var(--color-ink)] text-white'
                        : 'border border-[var(--color-line)] bg-[var(--color-paper)] text-[var(--color-muted)]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
              <div className="relative w-full sm:w-72">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--color-muted)]" />
                <input
                  type="text"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Search email, order ID, coupon..."
                  className="w-full rounded-md border border-[var(--color-line)] bg-[var(--color-paper)] py-2 pl-9 pr-3 text-xs"
                />
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-[var(--color-line)] bg-[var(--color-paper)]">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="border-b border-[var(--color-line)] text-xs text-[var(--color-muted)]">
                  <tr>
                    <th className="px-4 py-3 font-medium">Buyer / Template</th>
                    <th className="px-4 py-3 font-medium">Order ID</th>
                    <th className="px-4 py-3 font-medium">Amount</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Date</th>
                    <th className="px-4 py-3 font-medium text-right">Wish</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-line)]">
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-10 text-center text-[var(--color-muted)]">
                        {ordersLoaded ? 'No matching orders.' : 'Loading orders...'}
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map((o) => (
                      <tr key={o.id}>
                        <td className="px-4 py-3">
                          <p className="text-xs font-medium">{o.ownerEmail}</p>
                          <p className="text-[11px] text-[var(--color-muted)]">{o.templateSlug}</p>
                        </td>
                        <td className="px-4 py-3 font-mono text-[11px] text-[var(--color-muted)]">
                          <p>{o.razorpayOrderId}</p>
                          {o.razorpayPaymentId && (
                            <p className="text-emerald-700">{o.razorpayPaymentId}</p>
                          )}
                        </td>
                        <td className="px-4 py-3 tabular-nums">
                          <p className="text-sm font-semibold">{formatINR(o.amountINR)}</p>
                          {o.couponCode && (
                            <p className="text-[11px] text-emerald-700">
                              {o.couponCode} (-{formatINR(o.discountINR)})
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium capitalize ${
                              o.status === 'paid'
                                ? 'bg-emerald-100 text-emerald-700'
                                : o.status === 'failed'
                                ? 'bg-rose-100 text-rose-700'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {o.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs text-[var(--color-muted)]">
                          {o.createdAt
                            ? new Date(o.createdAt).toLocaleDateString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              })
                            : '-'}
                        </td>
                        <td className="px-4 py-3 text-right">
                          {o.wishSlug ? (
                            <a
                              href={`/wish/${o.wishSlug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-md border border-[var(--color-line)] px-2.5 py-1 text-xs hover:bg-[var(--color-surface)]"
                            >
                              Open
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          ) : (
                            <span className="text-xs text-[var(--color-muted)]">-</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 1: TEMPLATES & PRICING */}
        {tab === 'templates' && (
          <div className="mt-6 space-y-3">
            {GIFT_TEMPLATES.map((tpl) => {
              const draft = drafts[tpl.slug];
              const wishCount = wishesByTemplate[tpl.slug] || 0;
              const isOverridden = overriddenSlugs.has(tpl.slug);
              const priceNum = Number(draft?.priceINR);
              const origNum = Number(draft?.originalPriceINR);
              const pctOff =
                origNum > priceNum && priceNum > 0
                  ? Math.round(((origNum - priceNum) / origNum) * 100)
                  : 0;

              return (
                <div
                  key={tpl.slug}
                  className="rounded-xl border border-[var(--color-line)] bg-[var(--color-paper)] p-4 sm:p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-display text-lg font-medium">{tpl.title}</h2>
                        {isOverridden && (
                          <span className="rounded-full bg-[var(--color-blush)] px-2 py-0.5 text-[10px] font-medium text-[var(--color-accent)]">
                            DB override
                          </span>
                        )}
                        {pctOff > 0 && (
                          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-medium text-emerald-700">
                            {pctOff}% off
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-[var(--color-muted)]">
                        {tpl.slug} · {wishCount} wishes created
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-6 items-end">
                    <label className="block text-xs">
                      <span className="font-medium text-[var(--color-muted)]">Price (₹)</span>
                      <input
                        type="number"
                        min={0}
                        value={draft?.priceINR ?? ''}
                        onChange={(e) => updateDraft(tpl.slug, { priceINR: e.target.value })}
                        className="mt-1 w-full rounded-md border border-[var(--color-line)] bg-[var(--color-canvas)] px-3 py-2 text-sm tabular-nums"
                      />
                    </label>
                    <label className="block text-xs">
                      <span className="font-medium text-[var(--color-muted)]">
                        Original MRP (₹)
                      </span>
                      <input
                        type="number"
                        min={0}
                        placeholder="Optional sale"
                        value={draft?.originalPriceINR ?? ''}
                        onChange={(e) =>
                          updateDraft(tpl.slug, { originalPriceINR: e.target.value })
                        }
                        className="mt-1 w-full rounded-md border border-[var(--color-line)] bg-[var(--color-canvas)] px-3 py-2 text-sm tabular-nums"
                      />
                    </label>
                    <label className="block text-xs">
                      <span className="font-medium text-[var(--color-muted)]">Status</span>
                      <select
                        value={draft?.status ?? tpl.status}
                        onChange={(e) =>
                          updateDraft(tpl.slug, {
                            status: e.target.value as TemplateStatus,
                          })
                        }
                        className="mt-1 w-full rounded-md border border-[var(--color-line)] bg-[var(--color-canvas)] px-3 py-2 text-sm"
                      >
                        <option value="live">Live</option>
                        <option value="coming_soon">Coming Soon</option>
                      </select>
                    </label>
                    <label className="block text-xs">
                      <span className="font-medium text-[var(--color-muted)]">Order (1 = top)</span>
                      <input
                        type="number"
                        min={0}
                        placeholder="Auto"
                        value={draft?.sortOrder ?? ''}
                        onChange={(e) =>
                          updateDraft(tpl.slug, { sortOrder: e.target.value })
                        }
                        className="mt-1 w-full rounded-md border border-[var(--color-line)] bg-[var(--color-canvas)] px-3 py-2 text-sm tabular-nums"
                      />
                    </label>
                    <label className="flex items-center gap-2 pb-2 text-xs font-medium text-[var(--color-ink)] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(draft?.isFeatured)}
                        onChange={(e) =>
                          updateDraft(tpl.slug, { isFeatured: e.target.checked })
                        }
                        className="h-4 w-4 accent-[var(--color-accent)]"
                      />
                      Featured
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={savingSlug === tpl.slug}
                        onClick={() => saveTemplate(tpl.slug)}
                        className="flex-1 rounded-md bg-[var(--color-accent)] px-3 py-2 text-xs font-medium text-white hover:bg-[var(--color-accent-hover)] disabled:opacity-60 cursor-pointer"
                      >
                        {savingSlug === tpl.slug ? '...' : 'Save'}
                      </button>
                      {isOverridden && (
                        <button
                          type="button"
                          disabled={savingSlug === tpl.slug}
                          onClick={() => resetTemplate(tpl.slug)}
                          title="Reset to default file"
                          className="rounded-md border border-[var(--color-line)] p-2 text-[var(--color-muted)] hover:text-[var(--color-ink)] cursor-pointer"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 2: WISHES */}
        {tab === 'wishes' && (
          <div className="mt-6 space-y-4">
            <div className="relative w-full sm:w-80">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--color-muted)]" />
              <input
                type="text"
                value={wishSearch}
                onChange={(e) => setWishSearch(e.target.value)}
                placeholder="Search title, slug, name, template..."
                className="w-full rounded-md border border-[var(--color-line)] bg-[var(--color-paper)] py-2 pl-9 pr-3 text-xs"
              />
            </div>

            <div className="overflow-x-auto rounded-xl border border-[var(--color-line)] bg-[var(--color-paper)]">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="border-b border-[var(--color-line)] text-xs text-[var(--color-muted)]">
                  <tr>
                    <th className="px-4 py-3 font-medium">Wish</th>
                    <th className="px-4 py-3 font-medium">Template</th>
                    <th className="px-4 py-3 font-medium">For / From</th>
                    <th className="px-4 py-3 font-medium">Created</th>
                    <th className="px-4 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-line)]">
                  {filteredWishes.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-10 text-center text-[var(--color-muted)]">
                        {wishesLoaded ? 'No matching wishes.' : 'Loading wishes...'}
                      </td>
                    </tr>
                  ) : (
                    filteredWishes.map((w) => (
                      <tr key={w.id}>
                        <td className="px-4 py-3">
                          <p className="font-medium">{w.title}</p>
                          <p className="font-mono text-[11px] text-[var(--color-muted)]">{w.slug}</p>
                        </td>
                        <td className="px-4 py-3 text-xs text-[var(--color-muted)]">
                          {w.templateSlug}
                        </td>
                        <td className="px-4 py-3 text-xs">
                          {w.recipientName} / {w.senderName}
                        </td>
                        <td className="px-4 py-3 text-xs text-[var(--color-muted)]">
                          {w.createdAt
                            ? new Date(w.createdAt).toLocaleDateString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              })
                            : '-'}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-2">
                            <a
                              href={w.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="rounded-md border border-[var(--color-line)] p-1.5 text-[var(--color-ink)] hover:bg-[var(--color-surface)]"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                            {confirmWishId === w.id ? (
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => deleteWish(w.id)}
                                  className="rounded bg-rose-600 px-2 py-1 text-[11px] font-medium text-white cursor-pointer"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmWishId(null)}
                                  className="rounded border border-[var(--color-line)] px-2 py-1 text-[11px] cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmWishId(w.id)}
                                className="rounded-md p-1.5 text-[var(--color-muted)] hover:bg-[var(--color-blush)] hover:text-[var(--color-accent)] cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: USERS */}
        {tab === 'users' && (
          <div className="mt-6 space-y-4">
            <div className="relative w-full sm:w-80">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--color-muted)]" />
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search user name or email..."
                className="w-full rounded-md border border-[var(--color-line)] bg-[var(--color-paper)] py-2 pl-9 pr-3 text-xs"
              />
            </div>

            <div className="overflow-x-auto rounded-xl border border-[var(--color-line)] bg-[var(--color-paper)]">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="border-b border-[var(--color-line)] text-xs text-[var(--color-muted)]">
                  <tr>
                    <th className="px-4 py-3 font-medium">User</th>
                    <th className="px-4 py-3 font-medium">Provider</th>
                    <th className="px-4 py-3 font-medium">Wishes</th>
                    <th className="px-4 py-3 font-medium">Paid Orders</th>
                    <th className="px-4 py-3 font-medium">Spent</th>
                    <th className="px-4 py-3 font-medium text-right">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-line)]">
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-10 text-center text-[var(--color-muted)]">
                        {usersLoaded ? 'No matching users.' : 'Loading users...'}
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((u) => (
                      <tr key={u.id}>
                        <td className="px-4 py-3">
                          <p className="font-medium">{u.name}</p>
                          <p className="text-[11px] text-[var(--color-muted)]">{u.email}</p>
                        </td>
                        <td className="px-4 py-3 text-xs capitalize text-[var(--color-muted)]">
                          {u.authProvider}
                        </td>
                        <td className="px-4 py-3 tabular-nums text-xs">{u.wishCount}</td>
                        <td className="px-4 py-3 tabular-nums text-xs">{u.paidOrders}</td>
                        <td className="px-4 py-3 tabular-nums text-xs font-semibold">
                          {formatINR(u.totalSpentINR)}
                        </td>
                        <td className="px-4 py-3 text-right text-xs text-[var(--color-muted)]">
                          {u.createdAt
                            ? new Date(u.createdAt).toLocaleDateString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              })
                            : '-'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: COUPONS */}
        {tab === 'coupons' && (
          <div className="mt-6 space-y-6">
            <form
              onSubmit={createCoupon}
              className="rounded-xl border border-[var(--color-line)] bg-[var(--color-paper)] p-5 grid gap-3 sm:grid-cols-6 items-end"
            >
              <label className="block text-xs sm:col-span-2">
                <span className="font-medium text-[var(--color-muted)]">Code</span>
                <input
                  required
                  type="text"
                  placeholder="LOVE50"
                  value={newCoupon.code}
                  onChange={(e) =>
                    setNewCoupon((p) => ({ ...p, code: e.target.value.toUpperCase() }))
                  }
                  className="mt-1 w-full rounded-md border border-[var(--color-line)] bg-[var(--color-canvas)] px-3 py-2 text-sm font-mono uppercase"
                />
              </label>
              <label className="block text-xs">
                <span className="font-medium text-[var(--color-muted)]">Type</span>
                <select
                  value={newCoupon.discountType}
                  onChange={(e) =>
                    setNewCoupon((p) => ({
                      ...p,
                      discountType: e.target.value as 'percent' | 'flat',
                    }))
                  }
                  className="mt-1 w-full rounded-md border border-[var(--color-line)] bg-[var(--color-canvas)] px-3 py-2 text-sm"
                >
                  <option value="percent">% Off</option>
                  <option value="flat">Flat ₹</option>
                </select>
              </label>
              <label className="block text-xs">
                <span className="font-medium text-[var(--color-muted)]">Value</span>
                <input
                  required
                  type="number"
                  min={1}
                  value={newCoupon.value}
                  onChange={(e) => setNewCoupon((p) => ({ ...p, value: e.target.value }))}
                  className="mt-1 w-full rounded-md border border-[var(--color-line)] bg-[var(--color-canvas)] px-3 py-2 text-sm tabular-nums"
                />
              </label>
              <label className="block text-xs">
                <span className="font-medium text-[var(--color-muted)]">Max Uses</span>
                <input
                  type="number"
                  min={1}
                  placeholder="Unlimited"
                  value={newCoupon.maxUses}
                  onChange={(e) => setNewCoupon((p) => ({ ...p, maxUses: e.target.value }))}
                  className="mt-1 w-full rounded-md border border-[var(--color-line)] bg-[var(--color-canvas)] px-3 py-2 text-sm tabular-nums"
                />
              </label>
              <button
                type="submit"
                disabled={creatingCoupon}
                className="inline-flex items-center justify-center gap-1 rounded-md bg-[var(--color-ink)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--color-accent)] disabled:opacity-60 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                Add
              </button>
            </form>

            <div className="space-y-2.5">
              {coupons.length === 0 ? (
                <p className="rounded-xl border border-[var(--color-line)] bg-[var(--color-paper)] p-8 text-center text-sm text-[var(--color-muted)]">
                  {couponsLoaded ? 'No coupons yet.' : 'Loading coupons...'}
                </p>
              ) : (
                coupons.map((c) => (
                  <div
                    key={c.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--color-line)] bg-[var(--color-paper)] px-5 py-3.5"
                  >
                    <div>
                      <p className="font-mono text-sm font-semibold">{c.code}</p>
                      <p className="text-xs text-[var(--color-muted)]">
                        {c.discountType === 'percent' ? `${c.value}% off` : `₹${c.value} off`} ·
                        Used {c.usedCount}
                        {c.maxUses ? ` / ${c.maxUses}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleCoupon(c)}
                        className={`rounded-full px-3 py-1 text-xs font-medium cursor-pointer ${
                          c.active
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-[var(--color-surface)] text-[var(--color-muted)]'
                        }`}
                      >
                        {c.active ? 'Active' : 'Paused'}
                      </button>
                      {confirmCouponId === c.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => deleteCoupon(c)}
                            className="rounded bg-rose-600 px-2 py-1 text-[11px] font-medium text-white cursor-pointer"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmCouponId(null)}
                            className="rounded border border-[var(--color-line)] px-2 py-1 text-[11px] cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmCouponId(c.id)}
                          className="rounded-md p-1.5 text-[var(--color-muted)] hover:bg-[var(--color-blush)] hover:text-[var(--color-accent)] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}