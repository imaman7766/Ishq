import { NextResponse } from 'next/server';
import { connectDB } from '../../../lib/mongodb';
import TemplateSetting from '../../../models/TemplateSetting';

export async function GET() {
  try {
    await connectDB();
    const docs = await TemplateSetting.find({})
      .select('slug priceINR originalPriceINR status isFeatured sortOrder -_id')
      .lean();

    const overrides = {};
    for (const doc of docs) {
      overrides[doc.slug] = {
        ...(typeof doc.priceINR === 'number' ? { priceINR: doc.priceINR } : {}),
        ...(typeof doc.originalPriceINR === 'number'
          ? { originalPriceINR: doc.originalPriceINR }
          : { originalPriceINR: null }),
        ...(doc.status ? { status: doc.status } : {}),
        ...(typeof doc.isFeatured === 'boolean' ? { isFeatured: doc.isFeatured } : {}),
        ...(typeof doc.sortOrder === 'number'
          ? { sortOrder: doc.sortOrder }
          : { sortOrder: null }),
      };
    }

    return NextResponse.json(
      { ok: true, overrides },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (err) {
    console.error('GET /api/catalog-settings error:', err);
    return NextResponse.json({ ok: true, overrides: {} });
  }
}
