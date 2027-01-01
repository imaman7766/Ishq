import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin';
import { isSameOrigin } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import SiteBanner from '@/models/SiteBanner';

function safeHref(raw) {
  const s = String(raw || '').trim().slice(0, 200);
  if (!s) return '';
  if (s.startsWith('/') && !s.startsWith('//')) return s;
  if (s.startsWith('https://')) return s;
  return '';
}

export async function GET(req) {
  try {
    const auth = await requireAdmin(req);
    if (!auth.ok) return auth.response;

    await connectDB();
    const doc = await SiteBanner.findOne({ key: 'top-banner' })
      .select('enabled text couponCode linkHref linkLabel -_id')
      .lean();

    return NextResponse.json({
      ok: true,
      banner: doc || {
        enabled: false,
        text: '',
        couponCode: '',
        linkHref: '/templates',
        linkLabel: 'Explore',
      },
    });
  } catch (err) {
    if (err?.digest === 'HANGING_PROMISE_REJECTION' || err?.digest === 'DYNAMIC_SERVER_USAGE') {
      throw err;
    }
    console.error('GET /api/admin/banner error:', err);
    return NextResponse.json({ error: 'Could not load banner.' }, { status: 500 });
  }
}

export async function PATCH(req) {
  if (!isSameOrigin(req)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json().catch(() => ({}));
    const enabled = Boolean(body.enabled);
    const text = String(body.text || '').trim().slice(0, 160);
    const couponCode = String(body.couponCode || '').trim().toUpperCase().slice(0, 32);
    const rawHref = String(body.linkHref || '').trim();
    const linkHref = safeHref(rawHref);
    const linkLabel = String(body.linkLabel || '').trim().slice(0, 40);

    if (rawHref && !linkHref) {
      return NextResponse.json(
        { error: 'Link must start with / or https://' },
        { status: 400 }
      );
    }

    await connectDB();
    const banner = await SiteBanner.findOneAndUpdate(
      { key: 'top-banner' },
      {
        $set: { enabled, text, couponCode, linkHref, linkLabel },
        $setOnInsert: { key: 'top-banner' },
      },
      { upsert: true, new: true, runValidators: true }
    )
      .select('enabled text couponCode linkHref linkLabel -_id')
      .lean();

    return NextResponse.json({ ok: true, banner });
  } catch (err) {
    console.error('PATCH /api/admin/banner error:', err);
    return NextResponse.json({ error: 'Could not save banner.' }, { status: 500 });
  }
}
