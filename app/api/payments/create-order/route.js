import crypto from 'node:crypto';
import Razorpay from 'razorpay';
import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { getSession, isSameOrigin } from '@/lib/auth';
import Order from '@/models/Order';
import { getAuthoritativeTemplatePrice, computeCouponDiscount } from '@/lib/pricing-server';

export async function POST(req) {
  if (!isSameOrigin(req)) {
    return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  }

  const session = await getSession(req);
  if (!session?.userId) {
    return NextResponse.json({ error: 'Please sign in to continue.' }, { status: 401 });
  }

  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!keyId || !keySecret) {
    return NextResponse.json({ error: 'Razorpay keys missing on server.' }, { status: 500 });
  }

  const body = await req.json().catch(() => ({}));
  const templateSlug = String(body.templateSlug || '').trim();
  const couponCode = String(body.couponCode || '').trim().toUpperCase();

  await connectDB();
  const tpl = await getAuthoritativeTemplatePrice(templateSlug);
  if (!tpl) {
    return NextResponse.json({ error: 'Invalid or unavailable template.' }, { status: 400 });
  }

  let discountINR = 0;
  let appliedCode = null;
  if (couponCode) {
    const res = await computeCouponDiscount(couponCode, tpl.priceINR);
    if (res.error || !res.coupon) {
      return NextResponse.json({ error: res.error || 'Invalid coupon.' }, { status: 400 });
    }
    discountINR = res.discountINR;
    appliedCode = res.coupon.code;
  }

  const finalAmountINR = Math.max(1, tpl.priceINR - discountINR);
  const amountPaise = finalAmountINR * 100;
  const receipt = `ishq_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;

  try {
    const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
    const rzpOrder = await razorpay.orders.create({
      amount: amountPaise,
      currency: 'INR',
      receipt,
      notes: {
        templateSlug: tpl.slug,
        ownerId: String(session.userId),
        couponCode: appliedCode || '',
      },
    });

    const dbOrder = await Order.create({
      ownerId: String(session.userId),
      ownerEmail: String(session.email || ''),
      templateSlug: tpl.slug,
      couponCode: appliedCode,
      originalAmountINR: tpl.priceINR,
      discountINR,
      amountINR: finalAmountINR,
      razorpayOrderId: rzpOrder.id,
      status: 'pending',
    });

    return NextResponse.json({
      orderId: String(dbOrder._id),
      razorpayOrderId: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
      keyId,
      breakdown: {
        basePriceINR: tpl.priceINR,
        discountINR,
        finalAmountINR,
        couponCode: appliedCode,
      },
    });
  } catch (err) {
    const status = err?.statusCode === 401 ? 401 : 500;
    return NextResponse.json(
      { error: status === 401 ? 'Razorpay auth failed.' : 'Could not create order.' },
      { status }
    );
  }
}