import { NextResponse } from 'next/server';
import { requireAdmin } from '../../../../lib/admin';
import { connectDB } from '../../../../lib/mongodb';
import Order from '../../../../models/Order';

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function getStartOfTodayIST() {
  const istOffsetMs = 5.5 * 60 * 60 * 1000;
  const istNow = new Date(Date.now() + istOffsetMs);
  const utcMidnightForIST = Date.UTC(
    istNow.getUTCFullYear(),
    istNow.getUTCMonth(),
    istNow.getUTCDate()
  );
  return new Date(utcMidnightForIST - istOffsetMs);
}

export async function GET(req) {
  try {
    const auth = await requireAdmin(req);
    if (!auth.ok) return auth.response;

    await connectDB();

    const { searchParams } = new URL(req.url);
    const rawQ = (searchParams.get('q') || '').trim().slice(0, 100);
    const statusParam = (searchParams.get('status') || '').trim().toLowerCase();
    const limitRaw = Number(searchParams.get('limit') || 100);
    const limit = Number.isFinite(limitRaw) ? Math.min(Math.max(Math.floor(limitRaw), 1), 200) : 100;

    const filter = {};
    if (['pending', 'paid', 'failed'].includes(statusParam)) {
      filter.status = statusParam;
    }

    if (rawQ) {
      const safeRegex = new RegExp(escapeRegex(rawQ), 'i');
      filter.$or = [
        { ownerEmail: safeRegex },
        { razorpayOrderId: safeRegex },
        { razorpayPaymentId: safeRegex },
        { templateSlug: safeRegex },
        { wishSlug: safeRegex },
        { couponCode: safeRegex },
      ];
    }

    const startOfTodayIST = getStartOfTodayIST();

    const [orders, summaryRows] = await Promise.all([
      Order.find(filter)
        .select(
          'ownerId ownerEmail templateSlug couponCode originalAmountINR discountINR amountINR razorpayOrderId razorpayPaymentId status consumed wishSlug paidAt createdAt'
        )
        .sort({ createdAt: -1 })
        .limit(limit)
        .lean(),
      Order.aggregate([
        {
          $group: {
            _id: null,
            paidCount: { $sum: { $cond: [{ $eq: ['$status', 'paid'] }, 1, 0] } },
            pendingCount: { $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] } },
            failedCount: { $sum: { $cond: [{ $eq: ['$status', 'failed'] }, 1, 0] } },
            totalRevenueINR: {
              $sum: { $cond: [{ $eq: ['$status', 'paid'] }, { $ifNull: ['$amountINR', 0] }, 0] },
            },
            totalDiscountINR: {
              $sum: { $cond: [{ $eq: ['$status', 'paid'] }, { $ifNull: ['$discountINR', 0] }, 0] },
            },
            todayCount: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $eq: ['$status', 'paid'] },
                      { $gte: [{ $ifNull: ['$paidAt', '$createdAt'] }, startOfTodayIST] },
                    ],
                  },
                  1,
                  0,
                ],
              },
            },
            todayRevenueINR: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $eq: ['$status', 'paid'] },
                      { $gte: [{ $ifNull: ['$paidAt', '$createdAt'] }, startOfTodayIST] },
                    ],
                  },
                  { $ifNull: ['$amountINR', 0] },
                  0,
                ],
              },
            },
          },
        },
      ]),
    ]);

    const agg = summaryRows[0] || {
      paidCount: 0,
      pendingCount: 0,
      failedCount: 0,
      totalRevenueINR: 0,
      totalDiscountINR: 0,
      todayCount: 0,
      todayRevenueINR: 0,
    };

    const summary = {
      paidCount: agg.paidCount,
      pendingCount: agg.pendingCount,
      failedCount: agg.failedCount,
      totalRevenueINR: agg.totalRevenueINR,
      totalDiscountINR: agg.totalDiscountINR,
      todayCount: agg.todayCount,
      todayRevenueINR: agg.todayRevenueINR,
    };

    return NextResponse.json({
      ok: true,
      summary,
      orders: orders.map((o) => ({
        id: String(o._id),
        ownerEmail: o.ownerEmail || '',
        templateSlug: o.templateSlug || '',
        couponCode: o.couponCode || null,
        originalAmountINR: o.originalAmountINR ?? o.amountINR ?? 0,
        discountINR: o.discountINR ?? 0,
        amountINR: o.amountINR ?? 0,
        razorpayOrderId: o.razorpayOrderId || '',
        razorpayPaymentId: o.razorpayPaymentId || null,
        status: o.status || 'pending',
        consumed: Boolean(o.consumed),
        wishSlug: o.wishSlug || null,
        paidAt: o.paidAt || null,
        createdAt: o.createdAt || null,
      })),
    });
  } catch (err) {
    if (err?.digest === 'HANGING_PROMISE_REJECTION' || err?.digest === 'DYNAMIC_SERVER_USAGE') {
      throw err;
    }
    console.error('Admin orders error:', err);
    return NextResponse.json({ error: 'Could not load orders.' }, { status: 500 });
  }
}
