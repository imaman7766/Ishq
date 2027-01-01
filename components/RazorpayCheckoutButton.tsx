'use client';

import { useState } from 'react';
import { Check, Loader2 } from 'lucide-react';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, cb: (res: { error?: { description?: string } }) => void) => void;
    };
  }
}

function loadRazorpay(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.async = true;
    s.onload = () => resolve(Boolean(window.Razorpay));
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

type PayPhase = 'idle' | 'creating' | 'opening' | 'verifying' | 'done';

interface Props {
  templateSlug: string;
  templateTitle: string;
  priceINR: number;
  prefillName?: string;
  prefillEmail?: string;
  onBeforePay?: () => boolean;
  onPaid: (orderId: string, paymentId: string) => Promise<void> | void;
}

export function RazorpayCheckoutButton({
  templateSlug,
  templateTitle,
  priceINR,
  prefillName,
  prefillEmail,
  onBeforePay,
  onPaid,
}: Props) {
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    basePriceINR: number;
    discountINR: number;
    finalAmountINR: number;
  } | null>(null);
  const [couponMsg, setCouponMsg] = useState<string | null>(null);
  const [applying, setApplying] = useState(false);
  const [phase, setPhase] = useState<PayPhase>('idle');
  const [error, setError] = useState<string | null>(null);

  const busy = phase !== 'idle';
  const originalINR = appliedCoupon?.basePriceINR ?? priceINR;
  const discountINR = appliedCoupon?.discountINR ?? 0;
  const payableINR = appliedCoupon?.finalAmountINR ?? priceINR;

  const progressPct =
    phase === 'creating' ? 35 : phase === 'opening' ? 60 : phase === 'verifying' ? 88 : phase === 'done' ? 100 : 0;

  const buttonLabel =
    phase === 'creating'
      ? 'Preparing order...'
      : phase === 'opening'
      ? 'Waiting for payment...'
      : phase === 'verifying'
      ? 'Verifying & creating link...'
      : phase === 'done'
      ? 'Payment verified!'
      : `Pay ₹${payableINR} & Get Link`;

  const handleApplyCoupon = async () => {
    setCouponMsg(null);
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    setApplying(true);
    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ templateSlug, code }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.valid) {
        setAppliedCoupon(null);
        setCouponMsg(data.error || 'Invalid coupon code.');
        return;
      }
      setAppliedCoupon({
        code: data.code,
        basePriceINR: Number(data.basePriceINR ?? priceINR),
        discountINR: Number(data.discountINR ?? 0),
        finalAmountINR: Number(data.finalAmountINR ?? priceINR),
      });
      setCouponMsg(`Coupon ${data.code} applied! You saved ₹${Number(data.discountINR ?? 0)}.`);
    } catch {
      setCouponMsg('Could not validate coupon right now.');
    } finally {
      setApplying(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput('');
    setCouponMsg(null);
  };

  const handlePay = async () => {
    setError(null);
    if (onBeforePay && !onBeforePay()) return;
    setPhase('creating');

    try {
      const ok = await loadRazorpay();
      if (!ok || !window.Razorpay) {
        setError('Razorpay Checkout load nahi ho paya.');
        setPhase('idle');
        return;
      }

      const orderRes = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          templateSlug,
          couponCode: appliedCoupon?.code || '',
        }),
      });
      const orderData = await orderRes.json().catch(() => ({}));
      if (!orderRes.ok || !orderData.razorpayOrderId) {
        setError(orderData.error || 'Order create failed.');
        setPhase('idle');
        return;
      }

      setPhase('opening');
      const rzp = new window.Razorpay({
        key: orderData.keyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'Ishq',
        description: templateTitle,
        order_id: orderData.razorpayOrderId,
        prefill: { name: prefillName || '', email: prefillEmail || '' },
        theme: { color: '#9E2A4B' },
        modal: {
          ondismiss: () => {
            setPhase('idle');
            setError('Payment cancelled.');
          },
        },
        handler: async (resp: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          setPhase('verifying');
          const vRes = await fetch('/api/payments/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(resp),
          });
          const vData = await vRes.json().catch(() => ({}));
          if (!vRes.ok || !vData.verified) {
            setError(vData.error || 'Payment verification failed.');
            setPhase('idle');
            return;
          }
          setPhase('done');
          await onPaid(vData.orderId, vData.paymentId);
        },
      });

      rzp.on('payment.failed', (f) => {
        setPhase('idle');
        setError(f.error?.description || 'Payment failed. Dobara try karo.');
      });

      rzp.open();
    } catch {
      setPhase('idle');
      setError('Payment start nahi ho paya. Dobara try karo.');
    }
  };

  return (
    <div className="space-y-3 rounded-xl border border-black/10 bg-black/[0.02] p-4">
      <div className="flex gap-2">
        <input
          type="text"
          value={couponInput}
          disabled={Boolean(appliedCoupon) || busy}
          onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
          placeholder="Coupon code (optional)"
          className="flex-1 rounded-lg border border-black/15 bg-white px-3 py-2 text-sm text-neutral-900 disabled:bg-emerald-50 disabled:text-emerald-800"
        />
        {appliedCoupon ? (
          <button
            type="button"
            disabled={busy}
            onClick={handleRemoveCoupon}
            className="rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-600 disabled:opacity-50 cursor-pointer"
          >
            Remove
          </button>
        ) : (
          <button
            type="button"
            disabled={applying || busy}
            onClick={handleApplyCoupon}
            className="rounded-lg border border-black/15 bg-white px-4 py-2 text-sm font-medium text-neutral-900 disabled:opacity-60 cursor-pointer"
          >
            {applying ? '...' : 'Apply'}
          </button>
        )}
      </div>

      {couponMsg && (
        <p className={`ishq-fade-in text-xs font-medium ${appliedCoupon ? 'text-emerald-700' : 'text-red-600'}`}>
          {couponMsg}
        </p>
      )}

      <div className="space-y-1.5 rounded-lg border border-black/10 bg-white px-3.5 py-2.5 text-sm text-neutral-800">
        <div className="flex items-center justify-between">
          <span className="text-neutral-500">Template price</span>
          <span className={appliedCoupon ? 'text-neutral-400 line-through tabular-nums' : 'font-medium tabular-nums'}>
            ₹{originalINR}
          </span>
        </div>
        {appliedCoupon && (
          <div className="ishq-fade-in flex items-center justify-between text-emerald-700 font-medium">
            <span>Coupon ({appliedCoupon.code})</span>
            <span className="tabular-nums">−₹{discountINR}</span>
          </div>
        )}
        <div className="flex items-center justify-between border-t border-black/10 pt-1.5">
          <span className="font-medium text-neutral-900">Total payable</span>
          <span className="text-lg font-bold text-neutral-900 tabular-nums">₹{payableINR}</span>
        </div>
      </div>

      {/* #6 Button-to-progress morph */}
      <button
        type="button"
        disabled={busy}
        onClick={handlePay}
        className={`relative w-full overflow-hidden rounded-lg px-5 py-3 text-sm font-semibold text-white transition-all duration-300 cursor-pointer disabled:cursor-default ${
          phase === 'done'
            ? 'bg-emerald-600'
            : 'bg-[#9E2A4B] hover:bg-[#84213e] active:scale-[0.99]'
        }`}
      >
        {busy && phase !== 'done' && (
          <>
            <span
              aria-hidden="true"
              className="absolute inset-y-0 left-0 bg-white/15 transition-all duration-500 ease-out"
              style={{ width: `${progressPct}%` }}
            />
            <span
              aria-hidden="true"
              className="ishq-btn-sheen absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/20 to-transparent"
            />
          </>
        )}
        <span className="relative z-10 inline-flex items-center justify-center gap-2">
          {phase === 'done' && <Check className="h-4 w-4" />}
          {busy && phase !== 'done' && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>{buttonLabel}</span>
        </span>
      </button>
      {error && <p className="ishq-fade-in text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
}
