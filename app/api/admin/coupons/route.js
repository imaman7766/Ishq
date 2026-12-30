import { NextResponse } from 'next/server';
import { requireAdmin } from '../../../../lib/admin';
import { isSameOrigin } from '../../../../lib/auth';
import { connectDB } from '../../../../lib/mongodb';
import Coupon from '../../../../models/Coupon';

const CODE_RE = /^[A-Z0-9_-]{3,24}$/;

export async function GET(req) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;

  try {
    await connectDB();
    const docs = await Coupon.find({}).sort({ createdAt: -1 }).lean();
    const coupons = docs.map((c) => ({
      id: String(c._id),
      code: c.code,
      discountType: c.discountType,
      value: c.value,
      minOrderINR: c.minOrderINR || 0,
      maxUses: c.maxUses ?? null,
      usedCount: c.usedCount || 0,
      expiresAt: c.expiresAt || null,
      active: Boolean(c.active),
    }));
    return NextResponse.json({ ok: true, coupons });
  } catch (err) {
    console.error('GET /api/admin/coupons error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function POST(req) {
  if (!isSameOrigin(req)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    const code = String(body.code || '').trim().toUpperCase();
    if (!CODE_RE.test(code)) {
      return NextResponse.json(
        { error: 'Code must be 3–24 chars (A-Z, 0-9, -, _).' },
        { status: 400 }
      );
    }

    const discountType = body.discountType === 'flat' ? 'flat' : 'percent';
    const value = Number(body.value);
    if (
      !Number.isFinite(value) ||
      value < 1 ||
      (discountType === 'percent' && value > 99) ||
      (discountType === 'flat' && value > 100000)
    ) {
      return NextResponse.json({ error: 'Invalid discount value.' }, { status: 400 });
    }

    const minOrderINR = Math.max(0, Math.round(Number(body.minOrderINR) || 0));
    const maxUses =
      body.maxUses === '' || body.maxUses === null || body.maxUses === undefined
        ? null
        : Math.max(1, Math.round(Number(body.maxUses)));

    let expiresAt = null;
    if (body.expiresAt) {
      const parsed = new Date(body.expiresAt);
      if (Number.isNaN(parsed.getTime())) {
        return NextResponse.json({ error: 'Invalid expiry date.' }, { status: 400 });
      }
      expiresAt = parsed;
    }

    await connectDB();
    const created = await Coupon.create({
      code,
      discountType,
      value: Math.round(value),
      minOrderINR,
      maxUses,
      expiresAt,
      active: body.active !== false,
    });

    return NextResponse.json(
      {
        ok: true,
        coupon: {
          id: String(created._id),
          code: created.code,
          discountType: created.discountType,
          value: created.value,
          minOrderINR: created.minOrderINR,
          maxUses: created.maxUses,
          usedCount: created.usedCount,
          expiresAt: created.expiresAt,
          active: created.active,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    if (err?.code === 11000) {
      return NextResponse.json({ error: 'Coupon code already exists.' }, { status: 409 });
    }
    console.error('POST /api/admin/coupons error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}