import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { getSession } from '../../../../lib/auth';
import { connectDB } from '../../../../lib/mongodb';
import Wish from '../../../../models/Wish';

export async function DELETE(_req, context) {
  try {
    const session = await getSession();
    if (!session?.userId) {
      return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ ok: false, error: 'Invalid wish id.' }, { status: 400 });
    }

    await connectDB();
    const deleted = await Wish.findOneAndDelete({
      _id: id,
      ownerId: session.userId,
    });

    if (!deleted) {
      return NextResponse.json({ ok: false, error: 'Wish not found.' }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/my-wishes/[id] error:', err);
    return NextResponse.json({ ok: false, error: 'Could not delete wish.' }, { status: 500 });
  }
}