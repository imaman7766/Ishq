import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import SiteBanner from '@/models/SiteBanner';

export async function GET() {
  try {
    await connectDB();
    const doc = await SiteBanner.findOne({ key: 'top-banner' })
      .select('enabled text couponCode linkHref linkLabel -_id')
      .lean();

    if (!doc || !doc.enabled || !doc.text) {
      return NextResponse.json(
        { ok: true, banner: null },
        { headers: { 'Cache-Control': 'no-store' } }
      );
    }

    return NextResponse.json(
      { ok: true, banner: doc },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (err) {
    if (err?.digest === 'HANGING_PROMISE_REJECTION' || err?.digest === 'DYNAMIC_SERVER_USAGE') {
      throw err;
    }
    console.error('GET /api/site-banner error:', err);
    return NextResponse.json({ ok: true, banner: null });
  }
}
