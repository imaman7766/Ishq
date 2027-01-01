'use client';

import { useEffect, useState } from 'react';
import { Check, Megaphone } from 'lucide-react';

export function AdminBannerCard() {
  const [form, setForm] = useState({
    enabled: false,
    text: '',
    couponCode: '',
    linkHref: '/templates',
    linkLabel: 'Explore',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    fetch('/api/admin/banner', { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.ok && data.banner) {
          setForm({
            enabled: Boolean(data.banner.enabled),
            text: data.banner.text || '',
            couponCode: data.banner.couponCode || '',
            linkHref: data.banner.linkHref || '',
            linkLabel: data.banner.linkLabel || '',
          });
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    setErr('');
    try {
      const res = await fetch('/api/admin/banner', {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || 'Could not save banner.');
      setMsg(form.enabled ? 'Banner is now LIVE!' : 'Banner hidden.');
      window.setTimeout(() => setMsg(''), 2500);
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="ishq-shimmer h-28 w-full rounded-xl" />;
  }

  return (
    <form
      onSubmit={save}
      className="rounded-xl border border-[var(--color-line)] bg-[var(--color-paper)] p-5 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Megaphone className="h-4 w-4 text-[var(--color-accent)]" />
          <h2 className="font-display text-lg font-medium">Top Sale / Festival Banner</h2>
        </div>
        <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
          <input
            type="checkbox"
            checked={form.enabled}
            onChange={(e) => setForm((p) => ({ ...p, enabled: e.target.checked }))}
            className="h-4 w-4 accent-[var(--color-accent)]"
          />
          Show on website
        </label>
      </div>

      <div className="grid gap-3 sm:grid-cols-6 items-end">
        <label className="block text-xs sm:col-span-3">
          <span className="font-medium text-[var(--color-muted)]">Banner Message</span>
          <input
            type="text"
            placeholder="New Year Offer: Get ₹50 off on all wishes!"
            value={form.text}
            onChange={(e) => setForm((p) => ({ ...p, text: e.target.value }))}
            className="mt-1 w-full rounded-md border border-[var(--color-line)] bg-[var(--color-canvas)] px-3 py-2 text-sm"
          />
        </label>
        <label className="block text-xs">
          <span className="font-medium text-[var(--color-muted)]">Coupon Code</span>
          <input
            type="text"
            placeholder="NY50"
            value={form.couponCode}
            onChange={(e) => setForm((p) => ({ ...p, couponCode: e.target.value.toUpperCase() }))}
            className="mt-1 w-full rounded-md border border-[var(--color-line)] bg-[var(--color-canvas)] px-3 py-2 text-sm font-mono uppercase"
          />
        </label>
        <label className="block text-xs">
          <span className="font-medium text-[var(--color-muted)]">Link</span>
          <input
            type="text"
            placeholder="/templates"
            value={form.linkHref}
            onChange={(e) => setForm((p) => ({ ...p, linkHref: e.target.value }))}
            className="mt-1 w-full rounded-md border border-[var(--color-line)] bg-[var(--color-canvas)] px-3 py-2 text-sm"
          />
        </label>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[var(--color-accent)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--color-accent-hover)] disabled:opacity-60 cursor-pointer"
        >
          <Check className="h-4 w-4" />
          {saving ? '...' : 'Save'}
        </button>
      </div>

      {msg && <p className="text-xs font-medium text-emerald-700">{msg}</p>}
      {err && <p className="text-xs font-medium text-rose-600">{err}</p>}
    </form>
  );
}
