import { NextResponse } from 'next/server';
import { requireAdmin } from '../../../../../lib/admin';
import { isSameOrigin } from '../../../../../lib/auth';
import { connectDB } from '../../../../../lib/mongodb';
import TemplateSetting from '../../../../../models/TemplateSetting';

const SLUG_RE = /^[a-z0-9-]+$/;

export async function PATCH(req, { params }) {
  if (!isSameOrigin(req)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;

  try {
    const { slug } = await params;
    const cleanSlug = String(slug || '').trim().toLowerCase();
    if (!cleanSlug || !SLUG_RE.test(cleanSlug)) {
      return NextResponse.json({ error: 'Invalid slug' }, { status: 400 });
    }

    const body = await req.json();
    const update = {};

    if (body.priceINR !== undefined) {
      const price = Number(body.priceINR);
      if (!Number.isFinite(price) || price < 0 || price > 1000000) {
        return NextResponse.json({ error: 'Invalid priceINR' }, { status: 400 });
      }
      update.priceINR = Math.round(price);
    }

    if (body.originalPriceINR !== undefined) {
      if (body.originalPriceINR === null || body.originalPriceINR === '') {
        update.originalPriceINR = null;
      } else {
        const orig = Number(body.originalPriceINR);
        if (!Number.isFinite(orig) || orig < 0 || orig > 1000000) {
          return NextResponse.json(
            { error: 'Invalid originalPriceINR' },
            { status: 400 }
          );
        }
        update.originalPriceINR = Math.round(orig);
      }
    }

    if (body.status !== undefined) {
      if (body.status !== 'live' && body.status !== 'coming_soon') {
        return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
      }
      update.status = body.status;
    }

    if (body.isFeatured !== undefined) {
      update.isFeatured = Boolean(body.isFeatured);
    }

    if (body.sortOrder !== undefined) {
      if (body.sortOrder === null || body.sortOrder === '') {
        update.sortOrder = null;
      } else {
        const ord = Number(body.sortOrder);
        if (!Number.isFinite(ord) || ord < 0 || ord > 9999) {
          return NextResponse.json({ error: 'Invalid sortOrder' }, { status: 400 });
        }
        update.sortOrder = Math.floor(ord);
      }
    }

    if (Object.keys(update).length === 0) {
      return NextResponse.json({ error: 'No fields to update' }, { status: 400 });
    }

    await connectDB();
    const setting = await TemplateSetting.findOneAndUpdate(
      { slug: cleanSlug },
      { $set: update, $setOnInsert: { slug: cleanSlug } },
      { upsert: true, new: true, runValidators: true }
    )
      .select('slug priceINR originalPriceINR status isFeatured sortOrder updatedAt -_id')
      .lean();

    return NextResponse.json({ ok: true, setting });
  } catch (err) {
    console.error('PATCH /api/admin/templates/[slug] error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  if (!isSameOrigin(req)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;

  try {
    const { slug } = await params;
    const cleanSlug = String(slug || '').trim().toLowerCase();
    if (!cleanSlug || !SLUG_RE.test(cleanSlug)) {
      return NextResponse.json({ error: 'Invalid slug' }, { status: 400 });
    }

    await connectDB();
    await TemplateSetting.deleteOne({ slug: cleanSlug });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/admin/templates/[slug] error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
