import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { getSession, isSameOrigin } from '@/lib/auth';
import Order from '@/models/Order';
import Coupon from '@/models/Coupon';

export async function POST(req) {
  if (!isSameOrigin(req)) {
    return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  }

  const session = await getSession(req);
  if (!session?.userId) {
    return NextResponse.json({ error: 'Please sign in.' }, { status: 401 });
  }

  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!keySecret) {
    return NextResponse.json({ error: 'Razorpay secret missing on server.' }, { status: 500 });
  }

  const body = await req.json().catch(() => ({}));
  const razorpayOrderId = String(body.razorpay_order_id || '').trim();
  const razorpayPaymentId = String(body.razorpay_payment_id || '').trim();
  const razorpaySignature = String(body.razorpay_signature || '').trim();

  if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
    return NextResponse.json({ error: 'Missing payment verification fields.' }, { status: 400 });
  }

  if (!/^[a-f0-9]{64}$/i.test(razorpaySignature)) {
    return NextResponse.json({ verified: false, error: 'Invalid signature.' }, { status: 400 });
  }

  const expected = crypto
    .createHmac('sha256', keySecret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest('hex');

  const ok =
    Buffer.byteLength(expected, 'hex') === Buffer.byteLength(razorpaySignature, 'hex') &&
    crypto.timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(razorpaySignature, 'hex'));

  if (!ok) {
    return NextResponse.json({ verified: false, error: 'Signature mismatch.' }, { status: 400 });
  }

  await connectDB();

  // Atomically mark pending -> paid ONLY for the owning user
  const updated = await Order.findOneAndUpdate(
    {
      razorpayOrderId,
      ownerId: String(session.userId),
      status: 'pending',
    },
    {
      $set: {
        status: 'paid',
        razorpayPaymentId,
        paidAt: new Date(),
      },
    },
    { new: true }
  );

  if (updated) {
    if (updated.couponCode) {
      await Coupon.updateOne({ code: updated.couponCode }, { $inc: { usedCount: 1 } });
    }
    return NextResponse.json({
      verified: true,
      orderId: String(updated._id),
      paymentId: razorpayPaymentId,
    });
  }

  // Idempotent retry if already marked paid
  const existing = await Order.findOne({
    razorpayOrderId,
    ownerId: String(session.userId),
    status: 'paid',
  }).lean();

  if (existing) {
    return NextResponse.json({
      verified: true,
      alreadyVerified: true,
      orderId: String(existing._id),
      paymentId: existing.razorpayPaymentId,
    });
  }

  return NextResponse.json({ verified: false, error: 'Order not found.' }, { status: 404 });
}