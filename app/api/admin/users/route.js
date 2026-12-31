import { NextResponse } from 'next/server';
import { requireAdmin } from '../../../../lib/admin';
import { connectDB } from '../../../../lib/mongodb';
import User from '../../../../models/User';
import Wish from '../../../../models/Wish';
import Order from '../../../../models/Order';

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function GET(req) {
  try {
    const auth = await requireAdmin(req);
    if (!auth.ok) return auth.response;

    await connectDB();

    const { searchParams } = new URL(req.url);
    const rawQ = (searchParams.get('q') || '').trim().slice(0, 100);
    const limitRaw = Number(searchParams.get('limit') || 100);
    const limit = Number.isFinite(limitRaw) ? Math.min(Math.max(Math.floor(limitRaw), 1), 200) : 100;

    const filter = {};
    if (rawQ) {
      const safeRegex = new RegExp(escapeRegex(rawQ), 'i');
      filter.$or = [{ name: safeRegex }, { email: safeRegex }];
    }

    const users = await User.find(filter)
      .select('name email createdAt')
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    const userObjectIds = users.map((u) => u._id);
    const userIdStrings = users.map((u) => String(u._id));
    const matchIds = [...userObjectIds, ...userIdStrings];

    const [wishRows, orderRows] =
      matchIds.length > 0
        ? await Promise.all([
            Wish.aggregate([
              { $match: { ownerId: { $in: matchIds } } },
              { $group: { _id: '$ownerId', count: { $sum: 1 } } },
            ]),
            Order.aggregate([
              { $match: { ownerId: { $in: matchIds }, status: 'paid' } },
              {
                $group: {
                  _id: '$ownerId',
                  paidOrders: { $sum: 1 },
                  totalSpentINR: { $sum: { $ifNull: ['$amountINR', 0] } },
                },
              },
            ]),
          ])
        : [[], []];

    const wishMap = new Map();
    for (const row of wishRows) {
      const key = String(row._id);
      wishMap.set(key, (wishMap.get(key) || 0) + (row.count || 0));
    }

    const orderMap = new Map();
    for (const row of orderRows) {
      const key = String(row._id);
      const prev = orderMap.get(key) || { paidOrders: 0, totalSpentINR: 0 };
      orderMap.set(key, {
        paidOrders: prev.paidOrders + (row.paidOrders || 0),
        totalSpentINR: prev.totalSpentINR + (row.totalSpentINR || 0),
      });
    }

    return NextResponse.json({
      ok: true,
      users: users.map((u) => {
        const id = String(u._id);
        const ord = orderMap.get(id) || { paidOrders: 0, totalSpentINR: 0 };
        return {
          id,
          name: u.name || '',
          email: u.email || '',
          wishCount: wishMap.get(id) || 0,
          paidOrders: ord.paidOrders,
          totalSpentINR: ord.totalSpentINR,
          createdAt: u.createdAt || null,
        };
      }),
    });
  } catch (err) {
    if (err?.digest === 'HANGING_PROMISE_REJECTION' || err?.digest === 'DYNAMIC_SERVER_USAGE') {
      throw err;
    }
    console.error('Admin users error:', err);
    return NextResponse.json({ error: 'Could not load users.' }, { status: 500 });
  }
}
