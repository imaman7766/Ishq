import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { requireAdmin } from '../../../../../lib/admin';
import { isSameOrigin } from '../../../../../lib/auth';
import { connectDB } from '../../../../../lib/mongodb';
import Coupon from '../../../../../models/Coupon';

export async function PATCH(req, { params }) {
  if (!isSameOrigin(req)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;

  try {
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Invalid coupon ID' }, { status: 400 });
    }

    const body = await req.json();
    const update = {};
    if (typeof body.active === 'boolean') update.active = body.active;

    await connectDB();
    const updated = await Coupon.findByIdAndUpdate(
      id,
      { $set: update },
      { new: true }
    ).lean();

    if (!updated) {
      return NextResponse.json({ error: 'Coupon not found' }, { status: 404 });
    }

    return NextResponse.json({ ok: true, active: updated.active });
  } catch (err) {
    console.error('PATCH /api/admin/coupons/[id] error:', err);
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
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Invalid coupon ID' }, { status: 400 });
    }

    await connectDB();
    const deleted = await Coupon.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Coupon not found' }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/admin/coupons/[id] error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}