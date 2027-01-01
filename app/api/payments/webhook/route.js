import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Order from '@/models/Order';
import Coupon from '@/models/Coupon';

export async function POST(req) {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim();
    if (!webhookSecret) {
      return NextResponse.json(
        { error: 'Webhook secret not configured.' },
        { status: 503 }
      );
    }

    const signature = req.headers.get('x-razorpay-signature') || '';
    if (!/^[a-f0-9]{64}$/i.test(signature)) {
      return NextResponse.json({ error: 'Invalid signature.' }, { status: 400 });
    }

    const rawBody = await req.text();
    const expected = crypto
      .createHmac('sha256', webhookSecret)
      .update(rawBody)
      .digest('hex');

    const expectedBuf = Buffer.from(expected, 'hex');
    const providedBuf = Buffer.from(signature, 'hex');
    if (
      expectedBuf.length !== providedBuf.length ||
      !crypto.timingSafeEqual(expectedBuf, providedBuf)
    ) {
      return NextResponse.json({ error: 'Signature mismatch.' }, { status: 400 });
    }

    const event = JSON.parse(rawBody || '{}');
    const eventType = event?.event;
    const paymentEntity = event?.payload?.payment?.entity;
    const orderEntity = event?.payload?.order?.entity;
    const razorpayOrderId = paymentEntity?.order_id || orderEntity?.id;
    const razorpayPaymentId = paymentEntity?.id || null;

    if (!razorpayOrderId) {
      return NextResponse.json({ ok: true, ignored: true });
    }

    await connectDB();

    if (eventType === 'payment.captured' || eventType === 'order.paid') {
      const updated = await Order.findOneAndUpdate(
        {
          razorpayOrderId,
          status: { $ne: 'paid' },
        },
        {
          $set: {
            status: 'paid',
            ...(razorpayPaymentId ? { razorpayPaymentId } : {}),
            paidAt: new Date(),
          },
        },
        { new: true }
      ).lean();

      if (updated?.couponCode) {
        await Coupon.updateOne(
          { code: updated.couponCode },
          { $inc: { usedCount: 1 } }
        );
      }

      return NextResponse.json({ ok: true, updated: Boolean(updated) });
    }

    if (eventType === 'payment.failed') {
      await Order.updateOne(
        {
          razorpayOrderId,
          status: 'pending',
        },
        {
          $set: {
            status: 'failed',
            ...(razorpayPaymentId ? { razorpayPaymentId } : {}),
          },
        }
      );
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ ok: true, ignored: true });
  } catch (err) {
    if (err?.digest === 'HANGING_PROMISE_REJECTION' || err?.digest === 'DYNAMIC_SERVER_USAGE') {
      throw err;
    }
    console.error('Razorpay webhook error:', err);
    return NextResponse.json({ error: 'Webhook processing failed.' }, { status: 500 });
  }
}
