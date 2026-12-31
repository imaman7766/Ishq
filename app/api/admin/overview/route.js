import { NextResponse } from 'next/server';
import { requireAdmin } from '../../../../lib/admin';
import { connectDB } from '../../../../lib/mongodb';
import User from '../../../../models/User';
import Wish from '../../../../models/Wish';
import TemplateSetting from '../../../../models/TemplateSetting';
import Coupon from '../../../../models/Coupon';

export async function GET(req) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;

  try {
    await connectDB();
    const [totalUsers, totalWishes, templateCounts, settings, activeCoupons] =
      await Promise.all([
        User.countDocuments(),
        Wish.countDocuments(),
        Wish.aggregate([
          { $group: { _id: '$templateSlug', count: { $sum: 1 } } },
        ]),
        TemplateSetting.find({})
          .select('slug priceINR originalPriceINR status isFeatured sortOrder updatedAt -_id')
          .lean(),
        Coupon.countDocuments({ active: true }),
      ]);

    const wishesByTemplate = {};
    for (const row of templateCounts) {
      wishesByTemplate[row._id || 'unknown'] = row.count;
    }

    return NextResponse.json({
      ok: true,
      admin: auth.user,
      stats: { totalUsers, totalWishes, activeCoupons },
      wishesByTemplate,
      settings,
    });
  } catch (err) {
    console.error('GET /api/admin/overview error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}