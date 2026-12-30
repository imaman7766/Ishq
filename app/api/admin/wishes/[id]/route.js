import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { requireAdmin } from '../../../../../lib/admin';
import { isSameOrigin } from '../../../../../lib/auth';
import { connectDB } from '../../../../../lib/mongodb';
import Wish from '../../../../../models/Wish';

export async function DELETE(req, { params }) {
  if (!isSameOrigin(req)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;

  try {
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Invalid wish ID' }, { status: 400 });
    }

    await connectDB();
    const deleted = await Wish.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Wish not found' }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/admin/wishes/[id] error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}